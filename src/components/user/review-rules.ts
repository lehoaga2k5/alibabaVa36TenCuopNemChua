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

/** "Ngon, Giao nhanh. Nem rất ngon..." — cách lưu nội dung vào cột reviews.comment. */
export function buildReviewComment(tags: readonly string[], text: string): string {
  const body = text.trim();
  if (tags.length === 0) return body;
  return body ? `${tags.join(', ')}. ${body}` : tags.join(', ');
}
