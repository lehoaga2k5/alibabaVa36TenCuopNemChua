/**
 * Quy tắc tính tiền đơn hàng phía USER (dùng chung cho báo giá và đặt hàng).
 * Đây là module chạy trên server (không có 'use server' vì có hàm thường).
 */

import { eq } from 'drizzle-orm';
import { db, vouchers, type Voucher } from '@/db';
import { formatPrice, todayIsoVN } from '@/components/user/format';
import type { PricedCartItem } from './cart-pricing';
import { calcShippingFee, type StoreSettings } from './site-content';

export interface OrderTotals {
  subtotal: number;
  shippingFee: number;
  discount: number;
  total: number;
}

function formatDateVN(iso: string): string {
  const [year, month, day] = iso.split('-');
  return `${day}/${month}/${year}`;
}

export function normalizeVoucherCode(raw: string): string {
  return raw.trim().toUpperCase().slice(0, 40);
}

export async function findVoucherByCode(code: string): Promise<Voucher | undefined> {
  if (!code) return undefined;
  const [voucher] = await db.select().from(vouchers).where(eq(vouchers.code, code)).limit(1);
  return voucher;
}

/**
 * Lý do mã giảm giá không dùng được cho đơn này ('' nếu dùng được).
 * Hiệu lực tính theo ngày bắt đầu/kết thúc (ADMIN cũng tự tính trạng thái từ 2 ngày này).
 */
export function voucherProblem(voucher: Voucher | undefined, subtotal: number, today = todayIsoVN()): string {
  if (!voucher) return 'Mã giảm giá không tồn tại.';
  if (voucher.startDate > today) {
    return `Mã ${voucher.code} áp dụng từ ngày ${formatDateVN(voucher.startDate)}.`;
  }
  if (voucher.endDate < today) return `Mã ${voucher.code} đã hết hạn.`;
  if (voucher.usedCount >= voucher.usageLimit) return `Mã ${voucher.code} đã hết lượt sử dụng.`;
  if (subtotal < voucher.minOrderValue) {
    return `Mã ${voucher.code} áp dụng cho đơn từ ${formatPrice(voucher.minOrderValue)} (chưa tính phí giao hàng).`;
  }
  return '';
}

/** Số tiền giảm: theo số tiền cố định hoặc theo % tạm tính, không vượt quá tạm tính. */
export function voucherDiscount(voucher: Pick<Voucher, 'discountType' | 'discountValue'>, subtotal: number): number {
  const raw =
    voucher.discountType === 'percent'
      ? Math.floor((subtotal * voucher.discountValue) / 100)
      : voucher.discountValue;
  return Math.max(0, Math.min(raw, subtotal));
}

export function calcTotals(items: PricedCartItem[], settings: StoreSettings, discount: number): OrderTotals {
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const shippingFee = calcShippingFee(subtotal, settings);
  const safeDiscount = Math.max(0, Math.min(discount, subtotal));
  return { subtotal, shippingFee, discount: safeDiscount, total: subtotal + shippingFee - safeDiscount };
}

/** Các món đang có vấn đề (ngừng bán, hết hàng, vượt tồn kho) — có thì không cho đặt. */
export function itemProblems(items: PricedCartItem[]): string[] {
  return items.filter((item) => item.problem).map((item) => `${item.name}: ${item.problem}`);
}
