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
