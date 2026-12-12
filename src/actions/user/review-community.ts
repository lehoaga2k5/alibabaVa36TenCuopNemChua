'use server';

/**
 * Bấm "Hữu ích" và phản hồi dưới một đánh giá ở trang chi tiết sản phẩm (Figma 432:2406).
 * Cần đăng nhập tài khoản khách hàng. Mỗi tài khoản chỉ có một lượt Hữu ích cho mỗi đánh giá
 * (database chặn trùng bằng chỉ mục luot_huu_ich_danh_gia_moi_nguoi_mot_lan).
 */

import { and, eq, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { db, products, reviewHelpfuls, reviewReplies, reviews, users } from '@/db';
import { REPLY_MAX_LENGTH, REPLY_MIN_LENGTH } from '@/components/user/review-rules';
import type { ReviewReplyView } from './catalog';
import { getCurrentCustomer } from './session';

type Failure = { ok: false; message: string; needLogin?: boolean };
export type HelpfulResult = { ok: true; helped: boolean; count: number } | Failure;
export type ReplyResult = { ok: true; reply: ReviewReplyView } | Failure;

function toReviewId(raw: unknown): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

async function findReview(reviewId: number) {
  const [review] = await db
    .select({ id: reviews.id, userId: reviews.userId, productSlug: products.slug })
    .from(reviews)
    .innerJoin(products, eq(reviews.productId, products.id))
    .where(eq(reviews.id, reviewId))
    .limit(1);
  return review ?? null;
}

export async function toggleReviewHelpfulAction(rawReviewId: unknown): Promise<HelpfulResult> {
  const customer = await getCurrentCustomer();
  if (!customer) return { ok: false, needLogin: true, message: 'Đăng nhập để bấm Hữu ích cho đánh giá này.' };

  const reviewId = toReviewId(rawReviewId);
  const review = reviewId ? await findReview(reviewId) : null;
  if (!reviewId || !review) return { ok: false, message: 'Không tìm thấy đánh giá.' };
  if (review.userId === customer.id) return { ok: false, message: 'Bạn không thể bấm Hữu ích cho đánh giá của mình.' };

  const result = await db.transaction(async (tx) => {
    const [existing] = await tx
      .select({ id: reviewHelpfuls.id })
      .from(reviewHelpfuls)
      .where(and(eq(reviewHelpfuls.reviewId, reviewId), eq(reviewHelpfuls.userId, customer.id)))
      .limit(1);
    if (existing) {
      await tx.delete(reviewHelpfuls).where(eq(reviewHelpfuls.id, existing.id));
    } else {
      await tx
        .insert(reviewHelpfuls)
        .values({ reviewId, userId: customer.id, createdAt: new Date().toISOString() })
        .onConflictDoNothing();
    }
    const [{ count }] = await tx
      .select({ count: sql<number>`count(*)` })
      .from(reviewHelpfuls)
      .where(eq(reviewHelpfuls.reviewId, reviewId));
    return { helped: !existing, count: Number(count) };
  });

  revalidatePath(`/products/${review.productSlug}`);
  return { ok: true, ...result };
}

export async function replyToReviewAction(rawReviewId: unknown, rawContent: unknown): Promise<ReplyResult> {
  const customer = await getCurrentCustomer();
  if (!customer) return { ok: false, needLogin: true, message: 'Đăng nhập để phản hồi đánh giá này.' };

  const reviewId = toReviewId(rawReviewId);
  const review = reviewId ? await findReview(reviewId) : null;
  if (!reviewId || !review) return { ok: false, message: 'Không tìm thấy đánh giá.' };

  const content = typeof rawContent === 'string' ? rawContent.trim().replace(/\n{3,}/g, '\n\n') : '';
  if (content.length < REPLY_MIN_LENGTH) return { ok: false, message: 'Vui lòng nhập nội dung phản hồi.' };
  if (content.length > REPLY_MAX_LENGTH) {
    return { ok: false, message: `Phản hồi tối đa ${REPLY_MAX_LENGTH} ký tự.` };
  }

  const createdAt = new Date().toISOString();
  const [inserted] = await db
    .insert(reviewReplies)
    .values({ reviewId, userId: customer.id, content, createdAt })
    .returning({ id: reviewReplies.id });

  const [author] = await db
    .select({ avatarUrl: users.avatarUrl })
    .from(users)
    .where(eq(users.id, customer.id))
    .limit(1);

  revalidatePath(`/products/${review.productSlug}`);
  return {
    ok: true,
    reply: {
      id: inserted.id,
      content,
      createdAt,
      authorName: customer.fullName,
      authorAvatar: author?.avatarUrl ?? '',
    },
  };
}
