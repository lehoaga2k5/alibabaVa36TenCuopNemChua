/**
 * Sản phẩm nào trong một đơn được đánh giá (chạy trên server, không có 'use server').
 *
 * Bảng reviews gắn với product_id, không có cột combo, nên với combo ta đánh giá
 * từng sản phẩm bên trong (giống dữ liệu mẫu: đơn chỉ có combo vẫn có đánh giá cho sản phẩm thành phần).
 * Mỗi khách chỉ đánh giá một lần cho mỗi sản phẩm trong một đơn.
 */

import { and, eq } from 'drizzle-orm';
import { db, reviews } from '@/db';
import { parseReviewImages } from '@/components/user/review-rules';
import type { OrderView } from './order-queries';

export interface ExistingReview {
  rating: number;
  comment: string;
  adminReply: string | null;
  createdAt: string;
  images: string[];
}

export interface ReviewTarget {
  productId: number;
  name: string;
  spec: string;
  imageUrl: string;
  /** Tổng số lượng của sản phẩm này trong đơn (kể cả nằm trong combo). */
  quantity: number;
  /** Có giá trị khi sản phẩm nằm trong combo. */
  fromCombo: string | null;
  review: ExistingReview | null;
}

export async function getReviewTargets(order: OrderView, userId: number): Promise<ReviewTarget[]> {
  const byProduct = new Map<number, ReviewTarget>();
  const add = (target: Omit<ReviewTarget, 'review'>) => {
    const current = byProduct.get(target.productId);
    if (current) {
      current.quantity += target.quantity;
      if (!current.fromCombo) current.fromCombo = target.fromCombo;
    } else {
      byProduct.set(target.productId, { ...target, review: null });
    }
  };

  for (const item of order.items) {
    if (item.kind === 'product' && item.refId !== null) {
      add({
        productId: item.refId,
        name: item.name,
        spec: item.spec,
        imageUrl: item.imageUrl,
        quantity: item.quantity,
        fromCombo: null,
      });
    } else if (item.kind === 'combo') {
      for (const part of item.components) {
        add({
          productId: part.productId,
          name: part.name,
          spec: part.spec,
          imageUrl: part.imageUrl,
          quantity: part.quantity * item.quantity,
          fromCombo: item.name,
        });
      }
    }
  }

  const existing = await db
    .select()
    .from(reviews)
    .where(and(eq(reviews.orderId, order.id), eq(reviews.userId, userId)));
  for (const row of existing) {
    const target = byProduct.get(row.productId);
    if (target && !target.review) {
      target.review = {
        rating: row.rating,
        comment: row.comment,
        adminReply: row.adminReply,
        createdAt: row.createdAt,
        images: parseReviewImages(row.imagesJson),
      };
    }
  }
  return [...byProduct.values()];
}
