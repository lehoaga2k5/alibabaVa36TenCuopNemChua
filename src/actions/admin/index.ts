'use server';

/**
 * 🛠️ THÀNH VIÊN A (CHỦ REPO — PHỤ TRÁCH ADMIN)
 * Viết tất cả Server Actions của phía Quản trị tại thư mục `src/actions/admin/`
 * Ví dụ: duyệt/cập nhật trạng thái đơn hàng, CRUD sản phẩm/danh mục,
 * tạo phiếu nhập/xuất lô hàng, tạo voucher/combo, phản hồi đánh giá, cập nhật CMS...
 */

import { db, orders, orderStatusLogs } from '@/db';
import { getSession } from '@/lib/auth';
import type { OrderStatus } from '@/lib/constants';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function updateOrderStatusAction(
  orderId: number,
  nextStatus: OrderStatus,
  note = ''
) {
  if ((await getSession())?.role !== 'admin') throw new Error('Cần đăng nhập quản trị.');
  await db
    .update(orders)
    .set({
      orderStatus: nextStatus,
      ...(nextStatus === 'delivered' ? { paymentStatus: 'paid' as const } : {}),
    })
    .where(eq(orders.id, orderId));

  await db.insert(orderStatusLogs).values({
    orderId,
    status: nextStatus,
    note: note || `Admin cập nhật trạng thái sang ${nextStatus}`,
    createdAt: new Date().toISOString(),
  });

  revalidatePath('/admin/orders');
  revalidatePath('/admin');
}
