/**
 * Quy tắc dùng chung cho form đánh giá (server và trình duyệt đều dùng, không đụng database).
 */

/** Các ô "Cảm nhận nhanh" trong Figma 657:7427. Bảng reviews không có cột riêng nên được ghép vào đầu nội dung. */
export const QUICK_TAGS = ['Ngon', 'Đóng gói đẹp', 'Giao nhanh', 'Đáng mua lại'] as const;
export type QuickTag = (typeof QUICK_TAGS)[number];

export const RATING_LABEL: Record<number, string> = {
  1: 'Rất không hài lòng',
  2: 'Không hài lòng',
  3: 'Bình thường',
  4: 'Hài lòng',
  5: 'Rất hài lòng',
};

export const REVIEW_MAX_LENGTH = 500;

/** Phản hồi của khách dưới một đánh giá. */
export const REPLY_MIN_LENGTH = 2;
export const REPLY_MAX_LENGTH = 300;

/** Ảnh khách gửi kèm đánh giá — Figma 657:7403: "Tối đa 5 ảnh, mỗi ảnh ≤ 5MB". */
export const REVIEW_PHOTO_MAX = 5;
export const REVIEW_PHOTO_MAX_BYTES = 5 * 1024 * 1024;
/** Thư mục lưu ảnh khách tải lên (trong public/), tên tệp bắt đầu bằng id khách hàng. */
export const REVIEW_PHOTO_DIR = '/uploads/danh-gia/';
/** Địa chỉ nhận ảnh tải lên (src/app/(user)/danh-gia/anh/route.ts). */
export const REVIEW_PHOTO_UPLOAD_URL = '/danh-gia/anh';

/** Ảnh do chính khách này tải lên (chặn gắn ảnh của người khác hay đường dẫn lạ vào đánh giá). */
export function isOwnReviewPhoto(url: unknown, customerId: number): url is string {
  if (typeof url !== 'string') return false;
  const prefix = `${REVIEW_PHOTO_DIR}${customerId}-`;
  return url.startsWith(prefix) && /^[a-z0-9-]+\.(jpg|png|webp)$/.test(url.slice(REVIEW_PHOTO_DIR.length));
}

/** Đọc cột anh_danh_gia (mảng JSON) thành danh sách đường dẫn ảnh hợp lệ. */
export function parseReviewImages(json: string | null | undefined): string[] {
  try {
    const value: unknown = JSON.parse(json || '[]');
    return Array.isArray(value)
      ? value.filter((url): url is string => typeof url === 'string' && url.startsWith('/'))
      : [];
  } catch {
    return [];
  }
}

/** "Ngon, Giao nhanh. Nem rất ngon..." — cách lưu nội dung vào cột reviews.comment. */
export function buildReviewComment(tags: readonly string[], text: string): string {
  const body = text.trim();
  if (tags.length === 0) return body;
  return body ? `${tags.join(', ')}. ${body}` : tags.join(', ');
}
