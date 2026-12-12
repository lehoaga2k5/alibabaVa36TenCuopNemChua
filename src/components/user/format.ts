/** Khung nội dung chuẩn của Storefront: Figma rộng 1440px, lề 64px hai bên. */
export const CONTAINER = 'mx-auto w-full max-w-[1440px] px-4 md:px-8 xl:px-16';

/**
 * Hiệu ứng rê chuột vào thẻ — Figma 224:1185, 236:5041, 241:5143: thẻ nhấc lên 9px,
 * chuyển động ease-out 0,3 giây, rời chuột thì về chỗ cũ. Dùng bàn phím (focus) cũng nhấc lên.
 */
export const CARD_HOVER =
  'transition-transform duration-300 ease-out hover:-translate-y-[9px] focus-within:-translate-y-[9px] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:focus-within:translate-y-0';

/** Biến tên món thành vùng bấm phủ cả thẻ (nút giỏ hàng nằm trên, vẫn bấm riêng được). */
export const CARD_LINK_COVER = "after:absolute after:inset-0 after:rounded-[inherit] after:content-['']";

/** Số tiền không kèm "đ": "180.000" (thẻ Combo nổi bật trong Figma ghi giá kiểu này). */
export function formatAmount(amount: number): string {
  return new Intl.NumberFormat('vi-VN').format(Math.round(amount));
}

/** Giá hiển thị phía khách hàng theo Figma: "30.000đ". */
export function formatPrice(amount: number): string {
  return `${formatAmount(amount)}đ`;
}

export function discountPercent(price: number, originalPrice: number | null | undefined): number {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

/** Ngày hôm nay theo giờ Việt Nam, dạng YYYY-MM-DD (cùng cách ADMIN so sánh hạn voucher/lô hàng). */
export function todayIsoVN(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date());
}

/** "2 ngày trước", "1 tuần trước"... như Figma phần Đánh giá. */
export function timeAgoVN(iso: string, now: Date = new Date()): string {
  const diffMs = now.getTime() - new Date(iso).getTime();
  if (!Number.isFinite(diffMs)) return '';
  const minutes = Math.max(0, Math.floor(diffMs / 60_000));
  if (minutes < 1) return 'Vừa xong';
  if (minutes < 60) return `${minutes} phút trước`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} ngày trước`;
  if (days < 30) return `${Math.floor(days / 7)} tuần trước`;
  if (days < 365) return `${Math.floor(days / 30)} tháng trước`;
  return `${Math.floor(days / 365)} năm trước`;
}

/** 1240 → "1.2k" (dùng cho "Đã bán 1.2k+"). */
export function compactCount(value: number): string {
  if (value < 1000) return String(value);
  const k = Math.floor(value / 100) / 10;
  return `${Number.isInteger(k) ? k.toFixed(0) : k.toFixed(1)}k`;
}

function partsVN(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? '';
  return { day: get('day'), month: get('month'), year: get('year'), time: `${get('hour')}:${get('minute')}` };
}

/** "30/11/2026" theo giờ Việt Nam. */
export function formatDateVN(iso: string): string {
  const p = partsVN(iso);
  return p ? `${p.day}/${p.month}/${p.year}` : '';
}

/** "30/11/2026 - 14:05" (Figma: "Đặt ngày: 30/11/2026 - 14:05"). */
export function formatDateTimeVN(iso: string): string {
  const p = partsVN(iso);
  return p ? `${p.day}/${p.month}/${p.year} - ${p.time}` : '';
}

/** "14:05 - 30/11/2026" (Figma: mốc thời gian ở trang Theo dõi đơn hàng). */
export function formatTimeDateVN(iso: string): string {
  const p = partsVN(iso);
  return p ? `${p.time} - ${p.day}/${p.month}/${p.year}` : '';
}
