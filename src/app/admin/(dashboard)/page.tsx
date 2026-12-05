/**
 * 🛠️ THÀNH VIÊN A — TỔNG QUAN ADMIN DASHBOARD
 * Figma Node: 841:12963 (ADMIN_TỔNG QUAN)
 * Link: https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=841-12963
 */

import Link from 'next/link';
import { db, inventoryBatches, orders, products, reviews, users } from '@/db';
import { formatVND } from '@/lib/format';
import { eq } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

export default async function AdminOverviewPage() {
  const allOrders = await db.select().from(orders);
  const allCustomers = await db.select().from(users).where(eq(users.role, 'customer'));
  const allProducts = await db.select().from(products);
  const allBatches = await db.select().from(inventoryBatches);
  const pendingReviews = await db.select().from(reviews).where(eq(reviews.status, 'pending'));

  const validOrders = allOrders.filter((o) => o.orderStatus !== 'cancelled');
  const totalRevenue = validOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const avgOrder = validOrders.length ? Math.round(totalRevenue / validOrders.length) : 0;
  const expiringBatches = allBatches.filter((b) => b.status === 'expiring_soon');

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-ink">Tổng quan</h1>
          <p className="text-sm text-muted mt-1">
            Số liệu thời gian thực truy vấn trực tiếp từ SQLite (`data/nemchua36.db`)
          </p>
        </div>
        <Link
          href="/admin/reports"
          className="px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-hover"
        >
          Xem báo cáo chi tiết
        </Link>
      </div>

      {/* 4 Thẻ KPI chuẩn Figma 841:12963 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <div className="bg-white rounded-2xl border border-line p-5">
          <div className="text-sm font-medium text-ink-secondary">Tổng doanh thu</div>
          <div className="text-2xl font-bold text-primary mt-2">{formatVND(totalRevenue)}</div>
          <div className="text-xs text-muted mt-1.5">Tính trên các đơn hợp lệ</div>
        </div>

        <div className="bg-white rounded-2xl border border-line p-5">
          <div className="text-sm font-medium text-ink-secondary">Tổng đơn hàng</div>
          <div className="text-2xl font-bold text-primary mt-2">{allOrders.length}</div>
          <div className="text-xs text-muted mt-1.5">
            {allOrders.filter((o) => o.orderStatus === 'pending').length} đơn đang chờ xác nhận
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-line p-5">
          <div className="text-sm font-medium text-ink-secondary">Giá trị đơn trung bình</div>
          <div className="text-2xl font-bold text-primary mt-2">{formatVND(avgOrder)}</div>
          <div className="text-xs text-muted mt-1.5">Trên {validOrders.length} đơn hàng</div>
        </div>

        <div className="bg-white rounded-2xl border border-line p-5">
          <div className="text-sm font-medium text-ink-secondary">Khách hàng & Sản phẩm</div>
          <div className="text-2xl font-bold text-primary mt-2">
            {allCustomers.length} KH · {allProducts.length} SP
          </div>
          <div className="text-xs text-muted mt-1.5">Đang hoạt động trên hệ thống</div>
        </div>
      </div>

      {/* Khối Cần theo dõi */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-line p-6 space-y-4">
          <h2 className="text-lg font-bold text-ink">Cần theo dõi ngay</h2>

          <div className="flex items-center justify-between py-3 border-b border-line">
            <div>
              <div className="font-semibold text-sm">Lô hàng sắp hết hạn sử dụng</div>
              <div className="text-xs text-muted">
                {expiringBatches.length} lô cần ưu tiên xuất kho trước (FEFO)
              </div>
            </div>
            <Link
              href="/admin/warehouse"
              className="text-sm font-semibold text-primary hover:underline"
            >
              Xem kho hàng ›
            </Link>
          </div>

          <div className="flex items-center justify-between py-2">
            <div>
              <div className="font-semibold text-sm">Đánh giá chờ phản hồi</div>
              <div className="text-xs text-muted">
                {pendingReviews.length} nhận xét mới từ khách hàng
              </div>
            </div>
            <Link
              href="/admin/reviews"
              className="text-sm font-semibold text-primary hover:underline"
            >
              Xem đánh giá ›
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-line p-6 space-y-3">
          <h2 className="text-lg font-bold text-ink">Lối tắt quản trị nhanh</h2>
          <div className="grid grid-cols-2 gap-3 text-sm pt-1">
            <Link
              href="/admin/orders"
              className="p-3.5 rounded-xl bg-surface/60 hover:bg-primary-soft/40 font-medium"
            >
              📋 Duyệt đơn hàng mới
            </Link>
            <Link
              href="/admin/products"
              className="p-3.5 rounded-xl bg-surface/60 hover:bg-primary-soft/40 font-medium"
            >
              📦 Thêm / Sửa sản phẩm
            </Link>
            <Link
              href="/admin/promotions"
              className="p-3.5 rounded-xl bg-surface/60 hover:bg-primary-soft/40 font-medium"
            >
              🎟️ Tạo Voucher & Combo
            </Link>
            <Link
              href="/admin/website"
              className="p-3.5 rounded-xl bg-surface/60 hover:bg-primary-soft/40 font-medium"
            >
              🌐 Chỉnh nội dung Trang chủ
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
