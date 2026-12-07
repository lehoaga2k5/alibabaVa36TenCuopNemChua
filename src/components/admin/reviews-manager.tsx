'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ReviewReplyForm } from '@/components/admin/review-reply-form';
import { formatDateVN } from '@/lib/format';
import { MessageSquare, Search, Star, X } from 'lucide-react';

export interface AdminReviewRow {
  id: number;
  rating: number;
  comment: string;
  adminReply: string | null;
  status: 'pending' | 'replied';
  isFeaturedHome: boolean;
  createdAt: string;
  customerName: string;
  customerCode: string;
  productName: string;
}

export function ReviewsManager({
  rows,
  activeStatus,
  initialQ,
}: {
  rows: AdminReviewRow[];
  activeStatus: 'all' | 'pending' | 'replied';
  initialQ: string;
}) {
  const [selectedReview, setSelectedReview] = useState<AdminReviewRow | null>(null);
  const [starFilter, setStarFilter] = useState<'all' | '5' | '4' | '3' | '2' | '1'>('all');

  const counts = {
    all: rows.length,
    pending: rows.filter((r) => r.status === 'pending').length,
    replied: rows.filter((r) => r.status === 'replied').length,
  };

  const qLower = initialQ.trim().toLowerCase();
  const filtered = rows.filter((r) => {
    if (activeStatus !== 'all' && r.status !== activeStatus) return false;
    if (starFilter !== 'all' && String(r.rating) !== starFilter) return false;
    if (!qLower) return true;
    return (
      r.customerName.toLowerCase().includes(qLower) ||
      r.productName.toLowerCase().includes(qLower) ||
      r.comment.toLowerCase().includes(qLower)
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold text-ink">Danh sách đánh giá</h1>
        <Link
          href="/admin/chat"
          className="inline-flex items-center gap-2 rounded-xl border border-primary/40 bg-white px-4 py-2 text-sm font-semibold text-primary hover:bg-primary-soft/30"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Hộp thư Chat khách hàng ›</span>
        </Link>
      </div>

      {/* Segmented Bar chuẩn Figma 749:6137 */}
      <div className="bg-white rounded-2xl border border-line/80 p-1.5 grid grid-cols-3 gap-1.5 max-w-2xl">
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
              tab.key === 'all' && !initialQ
                ? '/admin/reviews'
                : `/admin/reviews?status=${tab.key}${initialQ ? `&q=${encodeURIComponent(initialQ)}` : ''}`
            }
            className={
              activeStatus === tab.key
                ? 'py-2 rounded-xl bg-primary-soft/75 text-primary text-sm font-semibold text-center'
                : 'py-2 rounded-xl text-ink-secondary text-sm font-medium text-center hover:bg-surface'
            }
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {/* Thanh tìm kiếm rộng hơn + Lọc số sao */}
      <form
        method="GET"
        action="/admin/reviews"
        className="flex flex-wrap items-center justify-between gap-3"
      >
        {activeStatus !== 'all' && <input type="hidden" name="status" value={activeStatus} />}
        <div className="relative flex-1 min-w-[280px] max-w-md">
          <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            name="q"
            defaultValue={initialQ}
            placeholder="Tìm theo khách hàng hoặc sản phẩm..."
            className="w-full rounded-xl border border-line bg-white pl-10 pr-3 py-2 text-sm"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={starFilter}
            onChange={(e) => setStarFilter(e.target.value as 'all' | '5' | '4' | '3' | '2' | '1')}
            className="rounded-xl border border-line bg-white px-3 py-2 text-sm"
            aria-label="Lọc theo số sao"
          >
            <option value="all">Số sao: Tất cả</option>
            <option value="5">5 sao</option>
            <option value="4">4 sao</option>
            <option value="3">3 sao</option>
            <option value="2">2 sao</option>
            <option value="1">1 sao</option>
          </select>
          <button
            type="submit"
            className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            Tìm
          </button>
        </div>
      </form>

      {/* Bảng danh sách đánh giá gọn chuẩn Figma 749:6137 */}
      <div className="bg-white rounded-2xl border border-line/80 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-surface/60 text-ink-secondary font-semibold border-b border-line">
            <tr>
              <th className="px-5 py-3.5">Khách hàng</th>
              <th className="px-5 py-3.5">Sản phẩm</th>
              <th className="px-5 py-3.5">Số sao</th>
              <th className="px-5 py-3.5">Trạng thái</th>
              <th className="px-5 py-3.5 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/80">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-muted">
                  Không có đánh giá nào phù hợp.
                </td>
              </tr>
            ) : (
              filtered.map((rv) => (
                <tr key={rv.id} className="hover:bg-surface/40">
                  <td className="px-5 py-4 font-medium text-ink whitespace-nowrap">
                    <Link
                      href={`/admin/customers/${rv.customerCode}`}
                      className="hover:text-primary hover:underline"
                    >
                      {rv.customerName}
                    </Link>
                  </td>
                  <td className="px-5 py-4 text-ink-secondary">{rv.productName}</td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`w-3.5 h-3.5 ${
                            n <= rv.rating ? 'fill-warning text-warning' : 'text-line'
                          }`}
                        />
                      ))}
                      <span className="ml-1.5 font-semibold text-ink">{rv.rating}/5</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                        rv.status === 'replied'
                          ? 'bg-primary-soft/75 text-primary'
                          : 'bg-warning-soft text-[#7A6200]'
                      }`}
                    >
                      {rv.status === 'replied' ? 'Đã phản hồi' : 'Chờ xử lý'}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setSelectedReview(rv)}
                      className="px-3.5 py-1.5 rounded-lg border border-line text-xs font-semibold text-primary hover:bg-surface"
                    >
                      Chi tiết / Phản hồi
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Chi tiết & Phản hồi đánh giá chuẩn Figma 752:6182 */}
      {selectedReview && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-line w-full max-w-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <div>
                <h3 className="text-xl font-bold text-ink">Chi tiết đánh giá</h3>
                <p className="text-xs text-muted mt-0.5">
                  Ngày đánh giá: {formatDateVN(selectedReview.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReview(null)}
                className="p-1.5 rounded-lg hover:bg-surface"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-muted text-xs block">Khách hàng</span>
                <strong className="text-ink">{selectedReview.customerName}</strong>
              </div>
              <div>
                <span className="text-muted text-xs block">Sản phẩm</span>
                <strong className="text-ink">{selectedReview.productName}</strong>
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-muted mb-1.5">Nội dung đánh giá</div>
              <div className="rounded-xl bg-surface p-3.5 text-sm text-ink">
                {selectedReview.comment}
              </div>
            </div>

            <ReviewReplyForm
              reviewId={selectedReview.id}
              initialReply={selectedReview.adminReply}
              initialFeatured={selectedReview.isFeaturedHome}
            />
          </div>
        </div>
      )}
    </div>
  );
}
