'use server';

/**
 * Gửi đánh giá sản phẩm sau khi đơn đã giao.
 * Ghi vào bảng reviews dùng chung: ADMIN thấy ngay ở trang Đánh giá (trạng thái "Chờ xử lý") để phản hồi.
 */

import { and, eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { db, reviews } from '@/db';
import {
  buildReviewComment,
  isOwnReviewPhoto,
  QUICK_TAGS,
  REVIEW_MAX_LENGTH,
  REVIEW_PHOTO_MAX,
} from '@/components/user/review-rules';
import { findOrderByCode } from './order-queries';
import { reviewPhotoExists } from './review-photo-store';
import { getReviewTargets } from './review-queries';
import { getCurrentCustomer } from './session';

export interface ReviewEntryInput {
  productId: number;
  rating: number;
  tags: string[];
  comment: string;
  /** Ảnh đã tải lên qua /danh-gia/anh (đường dẫn /uploads/danh-gia/...). */
  images?: string[];
}

export interface ReviewResult {
  ok: boolean;
  message: string;
  /** Lỗi theo từng sản phẩm (productId → thông báo). */
  productErrors?: Record<number, string>;
  saved?: number;
}

export async function submitReviewsAction(rawCode: unknown, rawEntries: unknown): Promise<ReviewResult> {
  const customer = await getCurrentCustomer();
  if (!customer) return { ok: false, message: 'Vui lòng đăng nhập để gửi đánh giá.' };

  const order = await findOrderByCode(typeof rawCode === 'string' ? rawCode : '');
  if (!order || order.userId !== customer.id) return { ok: false, message: 'Không tìm thấy đơn hàng.' };
  if (order.status !== 'delivered') {
    return { ok: false, message: 'Chỉ có thể đánh giá khi đơn hàng đã được giao thành công.' };
  }

  const targets = await getReviewTargets(order, customer.id);
  const open = new Set(targets.filter((t) => !t.review).map((t) => t.productId));

  if (!Array.isArray(rawEntries) || rawEntries.length === 0 || rawEntries.length > 30) {
    return { ok: false, message: 'Vui lòng chọn số sao cho ít nhất một sản phẩm.' };
  }

  const productErrors: Record<number, string> = {};
  const rows: (typeof reviews.$inferInsert)[] = [];
  const now = new Date().toISOString();

  for (const raw of rawEntries) {
    if (typeof raw !== 'object' || raw === null) continue;
    const entry = raw as Partial<ReviewEntryInput>;
    const productId = Number(entry.productId);
    if (!Number.isInteger(productId) || !open.has(productId)) continue;

    const rating = Number(entry.rating);
    const tags = Array.isArray(entry.tags)
      ? QUICK_TAGS.filter((tag) => (entry.tags as unknown[]).includes(tag))
      : [];
    const text = typeof entry.comment === 'string' ? entry.comment.trim() : '';

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      productErrors[productId] = 'Vui lòng chọn số sao để đánh giá sản phẩm này.';
      continue;
    }
    if (text.length > REVIEW_MAX_LENGTH) {
      productErrors[productId] = `Cảm nhận tối đa ${REVIEW_MAX_LENGTH} ký tự.`;
      continue;
    }
    const rawImages: unknown[] = Array.isArray(entry.images) ? entry.images : [];
    if (rawImages.length > REVIEW_PHOTO_MAX) {
      productErrors[productId] = `Tối đa ${REVIEW_PHOTO_MAX} ảnh cho mỗi sản phẩm.`;
      continue;
    }
    const images = [...new Set(rawImages.filter((url) => isOwnReviewPhoto(url, customer.id)))];
    const missing = await Promise.all(images.map(async (url) => !(await reviewPhotoExists(url))));
    if (images.length !== rawImages.length || missing.some(Boolean)) {
      productErrors[productId] = 'Có ảnh chưa tải lên xong hoặc không hợp lệ. Vui lòng xóa ảnh đó và thêm lại.';
      continue;
    }
    rows.push({
      productId,
      userId: customer.id,
      orderId: order.id,
      rating,
      comment: buildReviewComment(tags, text),
      status: 'pending',
      isFeaturedHome: false,
      createdAt: now,
      imagesJson: JSON.stringify(images),
    });
    open.delete(productId); // chống gửi trùng một sản phẩm trong cùng lần gửi
  }

  if (Object.keys(productErrors).length) {
    return { ok: false, message: 'Vui lòng kiểm tra lại các sản phẩm được đánh dấu.', productErrors };
  }
  if (rows.length === 0) {
    return { ok: false, message: 'Vui lòng chọn số sao cho ít nhất một sản phẩm chưa đánh giá.' };
  }

  const saved = await db.transaction(async (tx) => {
    let count = 0;
    for (const row of rows) {
      // Kiểm tra lại trong giao dịch để bấm gửi hai lần không tạo hai đánh giá.
      const [already] = await tx
        .select({ id: reviews.id })
        .from(reviews)
        .where(and(eq(reviews.orderId, order.id), eq(reviews.userId, customer.id), eq(reviews.productId, row.productId)))
        .limit(1);
      if (already) continue;
      await tx.insert(reviews).values(row);
      count += 1;
    }
    return count;
  });

  revalidatePath('/account/reviews');
  revalidatePath('/products', 'layout');
  revalidatePath('/');
  return { ok: true, message: `Đã ghi nhận ${saved} đánh giá.`, saved };
}
