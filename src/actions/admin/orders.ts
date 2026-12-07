'use server';

import { revalidatePath } from 'next/cache';
import { and, asc, eq, gte, ne, sql } from 'drizzle-orm';
import {
  comboItems,
  db,
  inventoryBatches,
  inventoryTransactions,
  orderItems,
  orders,
  orderStatusLogs,
  products,
  users,
} from '@/db';
import { getSession } from '@/lib/auth';

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const EXPIRING_SOON_DAYS = 15;

export interface OrderActionResult {
  ok: boolean;
  message: string;
  warning?: string;
}

class OrderActionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'OrderActionError';
  }
}

async function assertAdminSession(): Promise<void> {
  const session = await getSession();
  if (!session || session.role !== 'admin') {
    throw new OrderActionError('Bạn không có quyền quản trị để thực hiện thao tác này.');
  }
}

function getTodayIsoVN(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(
    new Date()
  );
}

function parsePositiveOrderId(form: FormData): number {
  const raw = form.get('orderId');
  const parsed = typeof raw === 'string' ? Number(raw.trim()) : NaN;
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    throw new OrderActionError('Mã định danh đơn hàng không hợp lệ.');
  }
  return parsed;
}

function readOptionalNote(form: FormData): string {
  const raw = form.get('note');
  if (typeof raw !== 'string') return '';
  return raw.trim().slice(0, 300);
}

function revalidateOrderPaths(orderCode?: string): void {
  revalidatePath('/admin');
  revalidatePath('/admin/orders');
  if (orderCode) {
    revalidatePath(`/admin/orders/${orderCode}`);
  }
  revalidatePath('/admin/warehouse');
  revalidatePath('/admin/products');
  revalidatePath('/admin/customers');
  revalidatePath('/');
  revalidatePath('/products');
}

function toOrderError(err: unknown): OrderActionResult {
  if (err instanceof OrderActionError) {
    return { ok: false, message: err.message };
  }
  console.error('Admin order action error:', err);
  return { ok: false, message: 'Đã xảy ra lỗi hệ thống khi xử lý đơn hàng.' };
}

/**
 * Xác nhận đơn hàng: pending -> processing
 * Atomic check: chỉ chuyển nếu đơn hiện tại đang là pending.
 */
export async function confirmOrderAction(
  _previous: OrderActionResult | null,
  form: FormData
): Promise<OrderActionResult> {
  try {
    await assertAdminSession();
    const orderId = parsePositiveOrderId(form);
    const customNote = readOptionalNote(form);
    const nowIso = new Date().toISOString();

    const orderCode = await db.transaction(async (tx) => {
      const [existing] = await tx
        .select({
          id: orders.id,
          orderCode: orders.orderCode,
          orderStatus: orders.orderStatus,
        })
        .from(orders)
        .where(eq(orders.id, orderId))
        .limit(1);

      if (!existing) {
        throw new OrderActionError('Không tìm thấy đơn hàng.');
      }

      if (existing.orderStatus !== 'pending') {
        throw new OrderActionError(
          `Đơn #${existing.orderCode} hiện không còn ở trạng thái Chờ xác nhận.`
        );
      }

      const updated = await tx
        .update(orders)
        .set({ orderStatus: 'processing' })
        .where(and(eq(orders.id, orderId), eq(orders.orderStatus, 'pending')))
        .returning({ id: orders.id });

      if (updated.length === 0) {
        throw new OrderActionError(
          `Đơn #${existing.orderCode} đã được xử lý trước đó.`
        );
      }

      await tx.insert(orderStatusLogs).values({
        orderId,
        status: 'processing',
        note: customNote || 'Admin đã xác nhận đơn hàng và bắt đầu chuẩn bị hàng',
        createdAt: nowIso,
      });

      return existing.orderCode;
    });

    revalidateOrderPaths(orderCode);
    return {
      ok: true,
      message: `Đã xác nhận đơn #${orderCode} và chuyển sang Đang xử lý.`,
    };
  } catch (err) {
    return toOrderError(err);
  }
}

/**
 * Giao đơn hàng & Xuất kho theo FEFO: processing -> shipping
 * - Chỉ thực hiện khi đơn đang ở trạng thái `processing`.
 * - Nếu bấm lặp lại / retry đồng thời: guard nguyên tử `WHERE order_status = 'processing'`
 *   trong transaction đảm bảo KHÔNG BAO GIỜ trừ kho 2 lần.
 * - Mở rộng sản phẩm trong combo (combo_items) thành nhu cầu sản phẩm lẻ.
 * - Ưu tiên trừ lô còn hạn sử dụng gần nhất trước (FEFO), bỏ qua lô đã hết hạn.
 * - Nếu thiếu hàng khả dụng hoặc không đủ lô còn hạn -> rollback toàn bộ và báo lỗi rõ ràng.
 */
export async function shipOrderAction(
  _previous: OrderActionResult | null,
  form: FormData
): Promise<OrderActionResult> {
  try {
    await assertAdminSession();
    const orderId = parsePositiveOrderId(form);
    const customNote = readOptionalNote(form);
    const now = new Date();
    const nowIso = now.toISOString();
    const todayIso = getTodayIsoVN();
    const todayTimestamp = Date.parse(todayIso);

    const outcome = await db.transaction(async (tx) => {
      const [order] = await tx
        .select({
          id: orders.id,
          orderCode: orders.orderCode,
          orderStatus: orders.orderStatus,
        })
        .from(orders)
        .where(eq(orders.id, orderId))
        .limit(1);

      if (!order) {
        throw new OrderActionError('Không tìm thấy đơn hàng.');
      }

      if (order.orderStatus !== 'processing') {
        throw new OrderActionError(
          `Không thể giao đơn #${order.orderCode}: trạng thái hiện tại không phải Đang xử lý (tránh xuất kho lặp lại).`
        );
      }

      // Chốt chuyển trạng thái trước bằng điều kiện nguyên tử để chống race condition / double submit
      const claimed = await tx
        .update(orders)
        .set({ orderStatus: 'shipping' })
        .where(and(eq(orders.id, orderId), eq(orders.orderStatus, 'processing')))
        .returning({ id: orders.id });

      if (claimed.length === 0) {
        throw new OrderActionError(
          `Đơn #${order.orderCode} đã được xuất giao trước đó, không trừ kho lần hai.`
        );
      }

      const items = await tx
        .select()
        .from(orderItems)
        .where(eq(orderItems.orderId, orderId));

      if (items.length === 0) {
        throw new OrderActionError('Đơn hàng không có sản phẩm nào để xuất kho.');
      }

      // Gom tổng số lượng cần xuất cho từng productId (bao gồm cả sản phẩm trong combo)
      const neededByProduct = new Map<number, number>();

      for (const item of items) {
        if (item.productId) {
          neededByProduct.set(
            item.productId,
            (neededByProduct.get(item.productId) ?? 0) + item.quantity
          );
        } else if (item.comboId) {
          const components = await tx
            .select()
            .from(comboItems)
            .where(eq(comboItems.comboId, item.comboId));
          for (const comp of components) {
            neededByProduct.set(
              comp.productId,
              (neededByProduct.get(comp.productId) ?? 0) + comp.quantity * item.quantity
            );
          }
        }
      }

      const usedBatchSummaries: string[] = [];
      const expiringWarnings: string[] = [];

      for (const [productId, requiredQty] of neededByProduct.entries()) {
        if (requiredQty <= 0) continue;

        const [product] = await tx
          .select({ id: products.id, name: products.name, stock: products.stock })
          .from(products)
          .where(eq(products.id, productId))
          .limit(1);

        if (!product) {
          throw new OrderActionError(`Sản phẩm ID #${productId} không còn tồn tại.`);
        }

        // Lấy các lô còn số lượng > 0 và chưa hết hạn, sắp xếp hạn dùng gần nhất trước (FEFO)
        const eligibleBatches = await tx
          .select()
          .from(inventoryBatches)
          .where(
            and(
              eq(inventoryBatches.productId, productId),
              gte(inventoryBatches.quantityRemaining, 1),
              gte(inventoryBatches.expiryDate, todayIso),
              ne(inventoryBatches.status, 'expired')
            )
          )
          .orderBy(asc(inventoryBatches.expiryDate), asc(inventoryBatches.id));

        const totalValidAvailable = eligibleBatches.reduce(
          (sum, b) => sum + b.quantityRemaining,
          0
        );

        if (totalValidAvailable < requiredQty) {
          throw new OrderActionError(
            `Không đủ tồn kho còn hạn cho "${product.name}": cần ${requiredQty}, lô còn hạn chỉ còn ${totalValidAvailable}. Giao dịch xuất kho đã được hủy.`
          );
        }

        let remainingToPick = requiredQty;

        for (const batch of eligibleBatches) {
          if (remainingToPick <= 0) break;

          const takeQty = Math.min(batch.quantityRemaining, remainingToPick);

          const updatedBatch = await tx
            .update(inventoryBatches)
            .set({
              quantityRemaining: sql`${inventoryBatches.quantityRemaining} - ${takeQty}`,
            })
            .where(
              and(
                eq(inventoryBatches.id, batch.id),
                gte(inventoryBatches.quantityRemaining, takeQty)
              )
            )
            .returning({ id: inventoryBatches.id });

          if (updatedBatch.length === 0) {
            throw new OrderActionError(
              `Xung đột tồn kho tại lô ${batch.batchCode}. Vui lòng thử lại.`
            );
          }

          await tx.insert(inventoryTransactions).values({
            batchId: batch.id,
            productId,
            type: 'export',
            quantityChange: -takeQty,
            note: `Xuất kho FEFO cho đơn #${order.orderCode} (lô ${batch.batchCode}, HSD ${batch.expiryDate})`,
            createdAt: nowIso,
          });

          usedBatchSummaries.push(`${batch.batchCode} (-${takeQty})`);

          const expiryTs = Date.parse(batch.expiryDate);
          const daysLeft = Math.ceil((expiryTs - todayTimestamp) / MS_PER_DAY);
          if (batch.status === 'expiring_soon' || daysLeft <= EXPIRING_SOON_DAYS) {
            expiringWarnings.push(
              `Lô ${batch.batchCode} (${product.name}) còn ${Math.max(daysLeft, 0)} ngày hạn sử dụng (${batch.expiryDate})`
            );
          }

          remainingToPick -= takeQty;
        }

        await tx
          .update(products)
          .set({
            stock: sql`MAX(${products.stock} - ${requiredQty}, 0)`,
            soldCount: sql`${products.soldCount} + ${requiredQty}`,
            updatedAt: nowIso,
          })
          .where(eq(products.id, productId));
      }

      const logNote = [
        customNote || 'Bắt đầu giao hàng & xuất kho FEFO',
        usedBatchSummaries.length ? `Lô đã xuất: ${usedBatchSummaries.join(', ')}` : '',
      ]
        .filter(Boolean)
        .join(' · ');

      await tx.insert(orderStatusLogs).values({
        orderId,
        status: 'shipping',
        note: logNote,
        createdAt: nowIso,
      });

      return {
        orderCode: order.orderCode,
        usedBatchSummaries,
        expiringWarnings,
      };
    });

    revalidateOrderPaths(outcome.orderCode);

    return {
      ok: true,
      message: `Đơn #${outcome.orderCode} đang giao. Đã xuất FEFO: ${outcome.usedBatchSummaries.join(', ')}.`,
      warning:
        outcome.expiringWarnings.length > 0
          ? `Cảnh báo hạn dùng: ${outcome.expiringWarnings.join('; ')}.`
          : undefined,
    };
  } catch (err) {
    return toOrderError(err);
  }
}

/**
 * Hoàn tất giao hàng & xác nhận đã thu COD: shipping -> delivered
 */
export async function deliverOrderAction(
  _previous: OrderActionResult | null,
  form: FormData
): Promise<OrderActionResult> {
  try {
    await assertAdminSession();
    const orderId = parsePositiveOrderId(form);
    const customNote = readOptionalNote(form);
    const nowIso = new Date().toISOString();

    const orderCode = await db.transaction(async (tx) => {
      const [order] = await tx
        .select({
          id: orders.id,
          orderCode: orders.orderCode,
          orderStatus: orders.orderStatus,
          userId: orders.userId,
        })
        .from(orders)
        .where(eq(orders.id, orderId))
        .limit(1);

      if (!order) {
        throw new OrderActionError('Không tìm thấy đơn hàng.');
      }

      if (order.orderStatus !== 'shipping') {
        throw new OrderActionError(
          `Đơn #${order.orderCode} cần ở trạng thái Đang giao trước khi hoàn tất giao hàng.`
        );
      }

      const updated = await tx
        .update(orders)
        .set({
          orderStatus: 'delivered',
          paymentStatus: 'paid',
        })
        .where(and(eq(orders.id, orderId), eq(orders.orderStatus, 'shipping')))
        .returning({ id: orders.id });

      if (updated.length === 0) {
        throw new OrderActionError(
          `Đơn #${order.orderCode} đã được đánh dấu hoàn tất trước đó.`
        );
      }

      await tx.insert(orderStatusLogs).values({
        orderId,
        status: 'delivered',
        note: customNote || 'Giao hàng thành công & đã thu đủ tiền COD',
        createdAt: nowIso,
      });

      // Tự động cập nhật hạng khách hàng (BR CRM) nếu đơn gắn với tài khoản thành viên
      if (order.userId) {
        const deliveredOrders = await tx
          .select({ totalAmount: orders.totalAmount })
          .from(orders)
          .where(and(eq(orders.userId, order.userId), eq(orders.orderStatus, 'delivered')));

        const deliveredCount = deliveredOrders.length;
        const totalSpent = deliveredOrders.reduce((sum, o) => sum + o.totalAmount, 0);

        const nextTier: 'new' | 'loyal' | 'vip' =
          deliveredCount >= 6 || totalSpent >= 1_500_000
            ? 'vip'
            : deliveredCount >= 2 || totalSpent >= 400_000
              ? 'loyal'
              : 'new';

        await tx.update(users).set({ tier: nextTier }).where(eq(users.id, order.userId));
      }

      return order.orderCode;
    });

    revalidateOrderPaths(orderCode);
    return {
      ok: true,
      message: `Đơn #${orderCode} đã giao thành công và xác nhận thu tiền COD.`,
    };
  } catch (err) {
    return toOrderError(err);
  }
}

/**
 * Xác nhận thu tiền COD riêng (khi đơn đang giao hoặc đã giao nhưng chưa đánh dấu đã thu)
 */
export async function markOrderPaidAction(
  _previous: OrderActionResult | null,
  form: FormData
): Promise<OrderActionResult> {
  try {
    await assertAdminSession();
    const orderId = parsePositiveOrderId(form);
    const nowIso = new Date().toISOString();

    const orderCode = await db.transaction(async (tx) => {
      const [order] = await tx
        .select({
          id: orders.id,
          orderCode: orders.orderCode,
          orderStatus: orders.orderStatus,
          paymentStatus: orders.paymentStatus,
        })
        .from(orders)
        .where(eq(orders.id, orderId))
        .limit(1);

      if (!order) {
        throw new OrderActionError('Không tìm thấy đơn hàng.');
      }

      if (order.orderStatus === 'cancelled') {
        throw new OrderActionError('Không thể thu tiền cho đơn hàng đã hủy.');
      }

      if (order.paymentStatus === 'paid') {
        throw new OrderActionError(`Đơn #${order.orderCode} đã được xác nhận thu tiền trước đó.`);
      }

      await tx
        .update(orders)
        .set({ paymentStatus: 'paid' })
        .where(and(eq(orders.id, orderId), eq(orders.paymentStatus, 'unpaid')));

      await tx.insert(orderStatusLogs).values({
        orderId,
        status: order.orderStatus,
        note: 'Admin xác nhận đã thu tiền COD',
        createdAt: nowIso,
      });

      return order.orderCode;
    });

    revalidateOrderPaths(orderCode);
    return { ok: true, message: `Đã xác nhận thu tiền COD cho đơn #${orderCode}.` };
  } catch (err) {
    return toOrderError(err);
  }
}

/**
 * Hủy đơn hàng: chỉ cho phép khi đơn đang ở `pending` hoặc `processing` (chưa xuất kho giao)
 */
export async function cancelOrderAction(
  _previous: OrderActionResult | null,
  form: FormData
): Promise<OrderActionResult> {
  try {
    await assertAdminSession();
    const orderId = parsePositiveOrderId(form);
    const customNote = readOptionalNote(form);
    const nowIso = new Date().toISOString();

    const orderCode = await db.transaction(async (tx) => {
      const [order] = await tx
        .select({
          id: orders.id,
          orderCode: orders.orderCode,
          orderStatus: orders.orderStatus,
        })
        .from(orders)
        .where(eq(orders.id, orderId))
        .limit(1);

      if (!order) {
        throw new OrderActionError('Không tìm thấy đơn hàng.');
      }

      if (order.orderStatus !== 'pending' && order.orderStatus !== 'processing') {
        throw new OrderActionError(
          `Không thể hủy đơn #${order.orderCode} khi đơn đã xuất giao hoặc hoàn tất.`
        );
      }

      const updated = await tx
        .update(orders)
        .set({ orderStatus: 'cancelled' })
        .where(and(eq(orders.id, orderId), eq(orders.orderStatus, order.orderStatus)))
        .returning({ id: orders.id });

      if (updated.length === 0) {
        throw new OrderActionError(`Trạng thái đơn #${order.orderCode} đã thay đổi trước đó.`);
      }

      await tx.insert(orderStatusLogs).values({
        orderId,
        status: 'cancelled',
        note: customNote || 'Admin đã hủy đơn hàng',
        createdAt: nowIso,
      });

      return order.orderCode;
    });

    revalidateOrderPaths(orderCode);
    return { ok: true, message: `Đã hủy đơn #${orderCode}.` };
  } catch (err) {
    return toOrderError(err);
  }
}
