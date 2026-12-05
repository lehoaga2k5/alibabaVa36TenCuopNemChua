'use server';

/**
 * 👤 THÀNH VIÊN B (PHỤ TRÁCH USER / STOREFRONT)
 * Viết tất cả Server Actions của phía Khách hàng tại thư mục `src/actions/user/`
 * Ví dụ: đặt hàng (createOrderAction), áp mã giảm giá (validateVoucherAction),
 * đăng nhập/đăng ký KH, gửi đánh giá, gửi tin nhắn chat...
 */

import { db, vouchers } from '@/db';
import { eq } from 'drizzle-orm';

export async function checkVoucherAction(code: string) {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return { ok: false, message: 'Vui lòng nhập mã giảm giá.' };

  const [found] = await db.select().from(vouchers).where(eq(vouchers.code, normalized));
  if (!found || found.status !== 'active') {
    return { ok: false, message: 'Mã giảm giá không tồn tại hoặc đã hết hạn.' };
  }
  return { ok: true, voucher: found };
}
