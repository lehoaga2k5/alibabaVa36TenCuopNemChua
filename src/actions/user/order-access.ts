/**
 * Ai được xem / hủy một đơn hàng (chạy trên server, không có 'use server').
 *
 * - Đơn của thành viên (orders.user_id có giá trị): chỉ chính tài khoản đó, phải đăng nhập.
 * - Đơn của khách vãng lai (user_id rỗng): ai nhập đúng mã đơn + số điện thoại nhận hàng.
 *   Sau khi nhập đúng (hoặc ngay sau khi đặt hàng), server ghi một cookie httpOnly trên trình duyệt
 *   của chính khách để lần sau không phải nhập lại. Mỗi lần đọc vẫn so lại với database.
 */

import { cookies } from 'next/headers';
import { normalizePhone } from '@/components/user/contact-rules';

const COOKIE_NAME = 'nc36_guest_orders';
const MAX_ENTRIES = 5;

interface GuestEntry {
  code: string;
  phone: string;
}

async function readEntries(): Promise<GuestEntry[]> {
  const raw = (await cookies()).get(COOKIE_NAME)?.value;
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (e): e is GuestEntry =>
          typeof e === 'object' && e !== null && typeof e.code === 'string' && typeof e.phone === 'string'
      )
      .slice(0, MAX_ENTRIES);
  } catch {
    return [];
  }
}

/** Ghi nhớ quyền xem đơn của khách vãng lai. Chỉ gọi trong Server Action. */
export async function rememberGuestOrder(code: string, phone: string): Promise<void> {
  const entries = (await readEntries()).filter((e) => e.code !== code);
  entries.unshift({ code, phone: normalizePhone(phone) });
  (await cookies()).set(COOKIE_NAME, JSON.stringify(entries.slice(0, MAX_ENTRIES)), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function canAccessOrder(
  order: { code: string; userId: number | null; receiverPhone: string },
  customerId: number | null
): Promise<boolean> {
  if (order.userId !== null) return customerId === order.userId;
  const entries = await readEntries();
  return entries.some(
    (e) => e.code === order.code && normalizePhone(e.phone) === normalizePhone(order.receiverPhone)
  );
}
