'use server';

/**
 * Tra cứu đơn của khách vãng lai và hủy đơn phía khách hàng.
 * Quy tắc hủy giống ADMIN: ghi lịch sử trạng thái, KHÔNG hoàn lượt dùng voucher,
 * không đụng tới tồn kho (đơn "Chờ xác nhận" chưa bị trừ kho).
 */

import { and, eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { db, orders, orderStatusLogs } from '@/db';
import { PHONE_PATTERN, PHONE_RULE, normalizePhone } from '@/components/user/contact-rules';
import { canAccessOrder, rememberGuestOrder } from './order-access';
import { findOrderByCode, normalizeOrderCode } from './order-queries';
import { getCurrentCustomer } from './session';

export interface LookupState {
  message: string;
  fieldErrors?: Partial<Record<'code' | 'phone', string>>;
}

export async function lookupOrderAction(_previous: LookupState | null, form: FormData): Promise<LookupState> {
  const code = normalizeOrderCode(String(form.get('code') ?? ''));
  const phone = normalizePhone(String(form.get('phone') ?? '').slice(0, 20));

  const fieldErrors: LookupState['fieldErrors'] = {};
  if (!code) fieldErrors.code = 'Vui lòng nhập mã đơn hàng.';
  if (!PHONE_PATTERN.test(phone)) fieldErrors.phone = PHONE_RULE;
  if (Object.keys(fieldErrors).length) return { message: '', fieldErrors };

  const order = await findOrderByCode(code);
  // Cùng một thông báo cho "không có đơn" và "sai số điện thoại" để không lộ thông tin.
  const notFound = { message: 'Không tìm thấy đơn hàng khớp với mã đơn và số điện thoại đã nhập.' };
  if (!order || normalizePhone(order.receiverPhone) !== phone) return notFound;
  if (order.userId !== null) {
    return { message: 'Đơn hàng này thuộc một tài khoản thành viên. Vui lòng đăng nhập để xem chi tiết.' };
  }

  await rememberGuestOrder(order.code, phone);
  redirect(`/account/orders/${order.code}`);
}

export interface CancelResult {
  ok: boolean;
  message: string;
}

export async function cancelOrderAction(rawCode: unknown, rawReason: unknown): Promise<CancelResult> {
  const reason = typeof rawReason === 'string' ? rawReason.replace(/\s+/g, ' ').trim().slice(0, 200) : '';
  if (!reason) return { ok: false, message: 'Vui lòng chọn lý do hủy đơn.' };

  const [order, customer] = await Promise.all([
    findOrderByCode(typeof rawCode === 'string' ? rawCode : ''),
    getCurrentCustomer(),
  ]);
  if (!order || !(await canAccessOrder(order, customer?.id ?? null))) {
    return { ok: false, message: 'Không tìm thấy đơn hàng.' };
  }
  if (order.status !== 'pending') {
    return { ok: false, message: 'Đơn hàng đã được cửa hàng xác nhận nên không thể tự hủy. Vui lòng liên hệ cửa hàng.' };
  }

  const cancelled = await db.transaction(async (tx) => {
    // Chỉ hủy khi đơn VẪN đang "Chờ xác nhận" (phòng trường hợp ADMIN vừa xác nhận cùng lúc).
    const updated = await tx
      .update(orders)
      .set({ orderStatus: 'cancelled' })
      .where(and(eq(orders.id, order.id), eq(orders.orderStatus, 'pending')))
      .returning({ id: orders.id });
    if (updated.length === 0) return false;
    await tx.insert(orderStatusLogs).values({
      orderId: order.id,
      status: 'cancelled',
      note: `Khách hàng hủy đơn: ${reason}`,
      createdAt: new Date().toISOString(),
    });
    return true;
  });

  if (!cancelled) {
    return { ok: false, message: 'Đơn hàng vừa được cửa hàng cập nhật nên không thể hủy. Vui lòng tải lại trang.' };
  }
  revalidatePath('/account/orders');
  revalidatePath(`/account/orders/${order.code}`);
  return { ok: true, message: `Đã hủy đơn hàng #${order.code}.` };
}
