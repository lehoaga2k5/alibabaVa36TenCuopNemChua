/**
 * Quy tắc kiểm tra dữ liệu dùng chung cho form phía khách hàng.
 * File này không đụng tới database nên dùng được ở cả trình duyệt (kiểm tra nhanh)
 * lẫn Server Action (kiểm tra lại lần cuối).
 */

export const PHONE_PATTERN = /^0\d{9,10}$/;
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_RULE = 'Số điện thoại gồm 10–11 chữ số, bắt đầu bằng 0.';

/** Chuẩn hóa số điện thoại: bỏ khoảng trắng/dấu chấm, đổi +84 thành 0. */
export function normalizePhone(raw: string): string {
  const digits = raw.replace(/[\s.\-()]/g, '');
  return digits.startsWith('+84') ? `0${digits.slice(3)}` : digits;
}

/** 0972345678 → "0972 345 678" (cách hiển thị trong Figma). */
export function formatPhone(phone: string): string {
  const digits = normalizePhone(phone);
  if (/^0\d{9}$/.test(digits)) return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  return digits;
}

export function isStrongPassword(password: string): boolean {
  return password.length >= 8 && /[^A-Za-z0-9]/.test(password);
}
