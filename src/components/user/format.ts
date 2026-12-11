/** Khung nội dung chuẩn của Storefront: Figma rộng 1440px, lề 64px hai bên. */
export const CONTAINER = 'mx-auto w-full max-w-[1440px] px-4 md:px-8 xl:px-16';

/** Giá hiển thị phía khách hàng theo Figma: "30.000đ". */
export function formatPrice(amount: number): string {
  return `${new Intl.NumberFormat('vi-VN').format(Math.round(amount))}đ`;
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
