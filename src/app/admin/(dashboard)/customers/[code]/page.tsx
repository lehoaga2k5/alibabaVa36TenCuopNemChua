/**
 * 🛠️ THÀNH VIÊN A — HỒ SƠ CHI TIẾT KHÁCH HÀNG
 * Figma Node: 840:11589 (ADMIN_chitietkhachhang)
 */

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { desc, eq } from 'drizzle-orm';
import { ArrowLeft, Mail, MapPin, Phone, Star } from 'lucide-react';
import { CustomerTierForm } from '@/components/admin/customer-tier-form';
import { db, orders, products, reviews, users } from '@/db';
import { CUSTOMER_TIER_META, ORDER_STATUS_META, type OrderStatus } from '@/lib/constants';
import { formatDateVN, formatVND } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function AdminCustomerDetailPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const normalizedCode = decodeURIComponent(code).trim().toUpperCase();

  const [customer] = await db
    .select()
    .from(users)
    .where(eq(users.code, normalizedCode))
    .limit(1);

  if (!customer || customer.role !== 'customer') {
    notFound();
  }

  const [customerOrders, customerReviews] = await Promise.all([
    db
      .select()
      .from(orders)
      .where(eq(orders.userId, customer.id))
      .orderBy(desc(orders.createdAt)),
    db
      .select({
        id: reviews.id,
        rating: reviews.rating,
        comment: reviews.comment,
        status: reviews.status,
        createdAt: reviews.createdAt,
        productName: products.name,
      })
      .from(reviews)
      .innerJoin(products, eq(reviews.productId, products.id))
      .where(eq(reviews.userId, customer.id))
      .orderBy(desc(reviews.createdAt)),
  ]);

  const deliveredOrders = customerOrders.filter((o) => o.orderStatus === 'delivered');
  const totalDeliveredSpend = deliveredOrders.reduce((s, o) => s + o.totalAmount, 0);
  const tierMeta = CUSTOMER_TIER_META[customer.tier];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/customers"
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-line bg-white hover:bg-surface"
            aria-label="Quay lại danh sách khách hàng"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-ink">
              Hồ sơ khách hàng · {customer.code}
            </h1>
            <p className="text-sm text-muted mt-0.5">
              Tham gia từ {formatDateVN(customer.createdAt)}
            </p>
          </div>
        </div>

        <span className={`px-4 py-1.5 rounded-full text-sm font-semibold ${tierMeta.badgeClass}`}>
          {tierMeta.label}
        </span>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 items-start">
        {/* Thông tin hồ sơ & phân nhóm */}
        <div className="bg-white rounded-2xl border border-line p-6 space-y-4">
          <div>
            <div className="text-xl font-bold text-ink">{customer.fullName}</div>
            <div className="text-xs font-mono text-muted mt-0.5">Mã KH: {customer.code}</div>
          </div>

          <div className="space-y-2.5 text-sm text-ink-secondary">
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-muted" />
              <span>{customer.phone}</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-muted" />
              <span>{customer.email}</span>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-muted shrink-0 mt-0.5" />
              <span>{customer.address || 'Chưa cập nhật địa chỉ'}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="rounded-xl bg-surface p-3">
              <div className="text-xs text-muted">Đơn đã giao</div>
              <div className="text-lg font-bold text-primary mt-0.5">
                {deliveredOrders.length} đơn
              </div>
            </div>
            <div className="rounded-xl bg-surface p-3">
              <div className="text-xs text-muted">Tổng chi tiêu</div>
              <div className="text-lg font-bold text-primary mt-0.5">
                {formatVND(totalDeliveredSpend)}
              </div>
            </div>
          </div>

          <CustomerTierForm userId={customer.id} currentTier={customer.tier} />
        </div>

        {/* Lịch sử đơn hàng & Đánh giá */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-line overflow-hidden">
            <div className="px-6 py-4 border-b border-line font-bold text-ink">
              Lịch sử đơn hàng ({customerOrders.length})
            </div>
            <table className="w-full text-sm text-left">
              <thead className="bg-surface text-ink-secondary font-semibold border-b border-line">
                <tr>
                  <th className="px-5 py-3">Mã đơn</th>
                  <th className="px-5 py-3">Ngày đặt</th>
                  <th className="px-5 py-3">Tổng tiền</th>
                  <th className="px-5 py-3">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {customerOrders.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-8 text-center text-muted">
                      Khách hàng chưa có đơn hàng nào.
                    </td>
                  </tr>
                ) : (
                  customerOrders.map((o) => {
                    const meta = ORDER_STATUS_META[o.orderStatus as OrderStatus];
                    return (
                      <tr key={o.id} className="hover:bg-surface/40">
                        <td className="px-5 py-3.5 font-semibold">
                          <Link
                            href={`/admin/orders/${o.orderCode}`}
                            className="text-primary hover:underline"
                          >
                            #{o.orderCode}
                          </Link>
                        </td>
                        <td className="px-5 py-3.5 text-ink-secondary">
                          {formatDateVN(o.createdAt)}
                        </td>
                        <td className="px-5 py-3.5 font-semibold">{formatVND(o.totalAmount)}</td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${meta.badgeClass}`}
                          >
                            {meta.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="bg-white rounded-2xl border border-line p-6 space-y-4">
            <div className="font-bold text-ink">
              Đánh giá đã viết ({customerReviews.length})
            </div>
            {customerReviews.length === 0 ? (
              <p className="text-sm text-muted">Khách hàng chưa viết đánh giá nào.</p>
            ) : (
              <div className="space-y-3">
                {customerReviews.map((rv) => (
                  <div key={rv.id} className="rounded-xl border border-line p-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-ink">{rv.productName}</span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#7A6200]">
                        <Star className="w-3.5 h-3.5 fill-warning text-warning" />
                        {rv.rating}/5
                      </span>
                    </div>
                    <p className="text-sm text-ink-secondary">{rv.comment}</p>
                    <div className="text-xs text-muted">
                      {formatDateVN(rv.createdAt)} ·{' '}
                      {rv.status === 'replied' ? 'Đã phản hồi' : 'Chờ xử lý'}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
