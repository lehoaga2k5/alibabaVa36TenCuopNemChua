'use server';

/**
 * Thanh toán & đặt hàng (Figma 522:4423, 575:3942).
 *
 * Nguyên tắc:
 * - Giá, tồn kho, phí giao, mã giảm giá đều được tính lại trên server từ database;
 *   số tiền trình duyệt gửi lên không được dùng.
 * - Đơn mới ở trạng thái "pending" (Chờ xác nhận) + 1 dòng lịch sử trạng thái.
 * - KHÔNG trừ kho ở bước này: ADMIN trừ kho theo FEFO khi chuyển đơn sang "Đang giao".
 * - Lượt dùng voucher được tăng có điều kiện trong cùng transaction với việc tạo đơn.
 */

import { and, desc, eq, gte, like, lte, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { db, orderItems, orders, orderStatusLogs, vouchers } from '@/db';
import { PHONE_PATTERN, PHONE_RULE, formatPhone, normalizePhone } from '@/components/user/contact-rules';
import { todayIsoVN } from '@/components/user/format';
import { priceCartLines, sanitizeCartLines, type PricedCartItem } from './cart-pricing';
import {
  calcTotals,
  findVoucherByCode,
  itemProblems,
  normalizeVoucherCode,
  voucherDiscount,
  voucherProblem,
} from './order-rules';
import { rememberGuestOrder } from './order-access';
import { getCurrentCustomer } from './session';
import { getStoreSettings } from './site-content';

export interface CheckoutQuote {
  items: PricedCartItem[];
  subtotal: number;
  shippingFee: number;
  discount: number;
  total: number;
  freeShippingThreshold: number;
  defaultShippingFee: number;
  codEnabled: boolean;
  /** Mã giảm giá đang được áp dụng (null nếu không có hoặc không hợp lệ). */
  voucherCode: string | null;
  voucherError: string;
}

/** Báo giá cho trang Thanh toán: giá mới nhất + phí giao + giảm giá của mã đang nhập. */
export async function quoteCheckoutAction(lines: unknown, rawVoucherCode: unknown): Promise<CheckoutQuote> {
  const [items, settings] = await Promise.all([
    priceCartLines(sanitizeCartLines(lines)),
    getStoreSettings(),
  ]);
  const subtotal = calcTotals(items, settings, 0).subtotal;
  const code = normalizeVoucherCode(typeof rawVoucherCode === 'string' ? rawVoucherCode : '');

  let discount = 0;
  let voucherCode: string | null = null;
  let voucherError = '';
  if (code) {
    const voucher = await findVoucherByCode(code);
    voucherError = voucherProblem(voucher, subtotal);
    if (!voucherError && voucher) {
      discount = voucherDiscount(voucher, subtotal);
      voucherCode = voucher.code;
    }
  }

  return {
    items,
    ...calcTotals(items, settings, discount),
    freeShippingThreshold: settings.freeShippingThreshold,
    defaultShippingFee: settings.defaultShippingFee,
    codEnabled: settings.codEnabled,
    voucherCode,
    voucherError,
  };
}

export interface PlaceOrderInput {
  lines: unknown;
  receiverName: unknown;
  receiverPhone: unknown;
  shippingAddress: unknown;
  note: unknown;
  voucherCode: unknown;
}

export type ReceiverField = 'receiverName' | 'receiverPhone' | 'shippingAddress';

export interface PlaceOrderResult {
  ok: boolean;
  message: string;
  fieldErrors?: Partial<Record<ReceiverField, string>>;
  orderCode?: string;
  receiverPhone?: string;
  isMember?: boolean;
}

/** Lỗi nghiệp vụ hiển thị được cho khách (khác lỗi hệ thống). */
class CheckoutError extends Error {}

function readText(value: unknown, maxLength: number): string {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, maxLength) : '';
}

function isOrderCodeConflict(error: unknown): boolean {
  return error instanceof Error && error.message.includes('UNIQUE') && error.message.includes('order_code');
}

export async function placeOrderAction(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  const receiverName = readText(input?.receiverName, 100);
  const receiverPhone = normalizePhone(readText(input?.receiverPhone, 20));
  const shippingAddress = readText(input?.shippingAddress, 300);
  const note = readText(input?.note, 500);
  const code = normalizeVoucherCode(readText(input?.voucherCode, 40));

  const fieldErrors: Partial<Record<ReceiverField, string>> = {};
  if (receiverName.length < 2) fieldErrors.receiverName = 'Vui lòng nhập họ tên người nhận.';
  if (!PHONE_PATTERN.test(receiverPhone)) fieldErrors.receiverPhone = PHONE_RULE;
  if (shippingAddress.length < 10) fieldErrors.shippingAddress = 'Vui lòng nhập địa chỉ giao hàng đầy đủ.';
  if (Object.keys(fieldErrors).length) {
    return { ok: false, message: 'Vui lòng cập nhật đầy đủ thông tin nhận hàng.', fieldErrors };
  }

  const lines = sanitizeCartLines(input?.lines);
  if (lines.length === 0) return { ok: false, message: 'Giỏ hàng đang trống.' };

  const [items, settings, customer] = await Promise.all([
    priceCartLines(lines),
    getStoreSettings(),
    getCurrentCustomer(),
  ]);
  if (items.length !== lines.length) {
    return { ok: false, message: 'Một số món trong giỏ không còn tồn tại. Vui lòng tải lại trang.' };
  }
  const problems = itemProblems(items);
  if (problems.length) return { ok: false, message: `Chưa thể đặt hàng — ${problems.join('; ')}.` };
  if (!settings.codEnabled) {
    return {
      ok: false,
      message: 'Cửa hàng đang tạm ngưng nhận đơn thanh toán khi nhận hàng. Vui lòng liên hệ cửa hàng.',
    };
  }

  const subtotal = calcTotals(items, settings, 0).subtotal;
  const today = todayIsoVN();

  // Thử lại tối đa 3 lần nếu 2 khách đặt cùng lúc và trùng mã đơn.
  for (let attempt = 0; attempt < 3; attempt++) {
    const nowIso = new Date().toISOString();
    try {
      const orderCode = await db.transaction(async (tx) => {
        // 1) Chống bấm Đặt hàng 2 lần: cùng SĐT, địa chỉ, tạm tính trong 60 giây → dùng lại đơn vừa tạo.
        const since = new Date(Date.now() - 60_000).toISOString();
        const [recent] = await tx
          .select({ orderCode: orders.orderCode })
          .from(orders)
          .where(
            and(
              eq(orders.receiverPhone, receiverPhone),
              eq(orders.shippingAddress, shippingAddress),
              eq(orders.subtotal, subtotal),
              gte(orders.createdAt, since)
            )
          )
          .orderBy(desc(orders.id))
          .limit(1);
        if (recent) return recent.orderCode;

        // 2) Mã giảm giá: chỉ tăng lượt dùng khi mã còn hiệu lực và còn lượt (kiểm tra ngay trong câu UPDATE).
        let discount = 0;
        let voucherCode: string | null = null;
        if (code) {
          const [claimed] = await tx
            .update(vouchers)
            .set({ usedCount: sql`${vouchers.usedCount} + 1` })
            .where(
              and(
                eq(vouchers.code, code),
                sql`${vouchers.usedCount} < ${vouchers.usageLimit}`,
                lte(vouchers.startDate, today),
                gte(vouchers.endDate, today),
                lte(vouchers.minOrderValue, subtotal)
              )
            )
            .returning();
          if (!claimed) {
            const [voucher] = await tx.select().from(vouchers).where(eq(vouchers.code, code)).limit(1);
            throw new CheckoutError(voucherProblem(voucher, subtotal, today) || 'Mã giảm giá không còn hiệu lực.');
          }
          discount = voucherDiscount(claimed, subtotal);
          voucherCode = claimed.code;
        }
        const totals = calcTotals(items, settings, discount);

        // 3) Mã đơn theo định dạng dữ liệu hiện có: NC + 6 chữ số (VD: NC000139).
        const codeRows = await tx
          .select({ code: orders.orderCode })
          .from(orders)
          .where(like(orders.orderCode, 'NC%'));
        const maxNumber = codeRows.reduce((max, row) => {
          const n = Number(row.code.slice(2));
          return Number.isSafeInteger(n) && n > max ? n : max;
        }, 0);
        const newCode = `NC${String(maxNumber + 1).padStart(6, '0')}`;

        // 4) Lưu đơn, chi tiết đơn và lịch sử trạng thái.
        const [order] = await tx
          .insert(orders)
          .values({
            orderCode: newCode,
            userId: customer?.id ?? null,
            receiverName,
            receiverPhone,
            shippingAddress,
            note,
            subtotal: totals.subtotal,
            shippingFee: totals.shippingFee,
            discountAmount: totals.discount,
            totalAmount: totals.total,
            voucherCode,
            paymentMethod: 'COD',
            paymentStatus: 'unpaid',
            orderStatus: 'pending',
            createdAt: nowIso,
          })
          .returning({ id: orders.id });

        await tx.insert(orderItems).values(
          items.map((item) => ({
            orderId: order.id,
            productId: item.kind === 'product' ? item.id : null,
            comboId: item.kind === 'combo' ? item.id : null,
            itemName: item.name,
            unitPrice: item.unitPrice,
            quantity: item.quantity,
            lineTotal: item.unitPrice * item.quantity,
          }))
        );

        await tx.insert(orderStatusLogs).values({
          orderId: order.id,
          status: 'pending',
          note: 'Khách hàng đặt đơn trực tuyến',
          createdAt: nowIso,
        });

        return newCode;
      });

      // Khách vãng lai: nhớ quyền xem đơn vừa đặt để bấm "Xem chi tiết đơn hàng" là xem được ngay.
      if (!customer) await rememberGuestOrder(orderCode, receiverPhone);
      revalidatePath('/account/orders');
      return {
        ok: true,
        message: 'Đặt hàng thành công.',
        orderCode,
        receiverPhone: formatPhone(receiverPhone),
        isMember: customer !== null,
      };
    } catch (error) {
      if (error instanceof CheckoutError) return { ok: false, message: error.message };
      if (isOrderCodeConflict(error) && attempt < 2) continue;
      throw error;
    }
  }
  return { ok: false, message: 'Hệ thống đang bận, vui lòng bấm Đặt hàng lại.' };
}
