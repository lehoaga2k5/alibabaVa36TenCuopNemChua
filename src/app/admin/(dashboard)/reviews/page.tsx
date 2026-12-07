/**
 * 🛠️ THÀNH VIÊN A — QUẢN LÝ & PHẢN HỒI ĐÁNH GIÁ
 * Figma Nodes: 749:6137 (Danh sách), 752:6182 (Chi tiết & Phản hồi)
 */

import Link from 'next/link';
import { desc, eq } from 'drizzle-orm';
import { MessageSquare, Search, Star } from 'lucide-react';
import { ReviewReplyForm } from '@/components/admin/review-reply-form';
import { db, products, reviews, users } from '@/db';
import { formatDateVN } from '@/lib/format';

export const dynamic = 'force-dynamic';

type ReviewStatusFilter = 'all' | 'pending' | 'replied';

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const resolved = await searchParams;
  const activeStatus: ReviewStatusFilter =
    resolved.status === 'pending' || resolved.status === 'replied' ? resolved.status : 'all';
  const q = (resolved.q ?? '').trim();
  const qLower = q.toLowerCase();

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

  const counts = {
    all: rows.length,
    pending: rows.filter((r) => r.status === 'pending').length,
    replied: rows.filter((r) => r.status === 'replied').length,
  };

  const filtered = rows.filter((r) => {
    if (activeStatus !== 'all' && r.status !== activeStatus) return false;
    if (!qLower) return true;
    return (
      r.customerName.toLowerCase().includes(qLower) ||
      r.productName.toLowerCase().includes(qLower) ||
      r.comment.toLowerCase().includes(qLower)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-ink">Danh sách đánh giá</h1>
          <p className="text-sm text-muted mt-1">
            Theo dõi nhận xét từ khách hàng, gửi phản hồi và ghim đánh giá tiêu biểu lên Trang chủ
          </p>
        </div>

        <Link
          href="/admin/chat"
          className="inline-flex items-center gap-2 rounded-xl border border-primary/40 bg-primary-soft/30 px-4 py-2 text-sm font-semibold text-primary hover:bg-primary-soft/60"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Mở hộp thư Chat khách hàng ›</span>
        </Link>
      </div>

      {/* Bộ lọc trạng thái & tìm kiếm */}
      <div className="bg-white rounded-2xl border border-line p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: 'all', label: `Tất cả (${counts.all})` },
              { key: 'pending', label: `Chờ xử lý (${counts.pending})` },
              { key: 'replied', label: `Đã phản hồi (${counts.replied})` },
            ] as const
          ).map((tab) => (
            <Link
              key={tab.key}
              href={
                tab.key === 'all' && !q
                  ? '/admin/reviews'
                  : `/admin/reviews?status=${tab.key}${q ? `&q=${encodeURIComponent(q)}` : ''}`
              }
              className={
                activeStatus === tab.key
                  ? 'px-4 py-2 rounded-xl bg-primary text-white text-sm font-semibold'
                  : 'px-4 py-2 rounded-xl border border-line text-sm font-medium text-ink-secondary hover:bg-surface'
              }
            >
              {tab.label}
            </Link>
          ))}
        </div>

        <form method="GET" action="/admin/reviews" className="flex gap-2">
          {activeStatus !== 'all' && <input type="hidden" name="status" value={activeStatus} />}
          <div className="relative">
            <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              name="q"
              defaultValue={q}
              placeholder="Tìm theo khách hàng hoặc sản phẩm..."
              className="rounded-xl border border-line pl-9 pr-3 py-2 text-sm w-64"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            Tìm
          </button>
        </form>
      </div>

      {/* Danh sách đánh giá kèm form phản hồi */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-line p-10 text-center text-muted">
            Không có đánh giá nào phù hợp.
          </div>
        ) : (
          filtered.map((rv) => (
            <div key={rv.id} className="bg-white rounded-2xl border border-line p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href={`/admin/customers/${rv.customerCode}`}
                    className="font-bold text-ink hover:text-primary"
                  >
                    {rv.customerName}
                  </Link>
                  <span className="text-xs text-muted">· {rv.productName}</span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-warning-soft text-[#7A6200] text-xs font-bold">
                    <Star className="w-3.5 h-3.5 fill-warning text-warning" />
                    {rv.rating}/5
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <span className="text-muted">{formatDateVN(rv.createdAt)}</span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-semibold ${
                      rv.status === 'replied'
                        ? 'bg-success-soft text-[#146C0B]'
                        : 'bg-warning-soft text-[#7A6200]'
                    }`}
                  >
                    {rv.status === 'replied' ? 'Đã phản hồi' : 'Chờ xử lý'}
                  </span>
                </div>
              </div>

              <p className="text-sm text-ink-secondary leading-relaxed">{rv.comment}</p>

              <ReviewReplyForm
                reviewId={rv.id}
                initialReply={rv.adminReply}
                initialFeatured={rv.isFeaturedHome}
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
