/**
 * 🛠️ THÀNH VIÊN A — QUẢN LÝ & PHẢN HỒI ĐÁNH GIÁ
 * Figma Nodes: 749:6137 (Danh sách), 752:6182 (Chi tiết & Phản hồi)
 */

import { desc, eq } from 'drizzle-orm';
import { ReviewsManager } from '@/components/admin/reviews-manager';
import { db, products, reviews, users } from '@/db';

export const dynamic = 'force-dynamic';

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const resolved = await searchParams;
  const activeStatus =
    resolved.status === 'pending' || resolved.status === 'replied' ? resolved.status : 'all';
  const q = (resolved.q ?? '').trim();

  const rows = await db
    .select({
      id: reviews.id,
      rating: reviews.rating,
      comment: reviews.comment,
      adminReply: reviews.adminReply,
      status: reviews.status,
      isFeaturedHome: reviews.isFeaturedHome,
      createdAt: reviews.createdAt,
      customerName: users.fullName,
      customerCode: users.code,
      productName: products.name,
    })
    .from(reviews)
    .innerJoin(users, eq(reviews.userId, users.id))
    .innerJoin(products, eq(reviews.productId, products.id))
    .orderBy(desc(reviews.createdAt), desc(reviews.id));

  return <ReviewsManager rows={rows} activeStatus={activeStatus} initialQ={q} />;
}
