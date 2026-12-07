/**
 * 🛠️ THÀNH VIÊN A — TỔNG QUAN ADMIN DASHBOARD
 * Figma Node: 841:12963 (ADMIN_TỔNG QUAN)
 */

import Link from 'next/link';
import { desc, eq } from 'drizzle-orm';
import {
  chatMessages,
  db,
  inventoryBatches,
  orders,
  products,
  reviews,
  users,
  vouchers,
} from '@/db';
import { formatDateVN, formatVND } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function AdminOverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const { range } = await searchParams;
  const activeRange = range === '7d' ? '7d' : 'all';

  const [allOrders, allCustomers, allProducts, allBatches, pendingReviews, allVouchers, allChats] =
    await Promise.all([
      db.select().from(orders).orderBy(desc(orders.createdAt)),
      db.select().from(users).where(eq(users.role, 'customer')),
      db.select().from(products),
      db.select().from(inventoryBatches),
      db.select().from(reviews).where(eq(reviews.status, 'pending')),
      db.select().from(vouchers).orderBy(desc(vouchers.id)).limit(4),
      db.select().from(chatMessages),
    ]);

  const scopedOrders =
    activeRange === '7d'
      ? allOrders.filter((o) => o.createdAt.slice(0, 10) >= '2026-12-01')
      : allOrders;

  const validOrders = scopedOrders.filter((o) => o.orderStatus !== 'cancelled');
  const totalRevenue = validOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const avgOrder = validOrders.length ? Math.round(totalRevenue / validOrders.length) : 0;
  const expiringBatches = allBatches.filter(
    (b) => b.quantityRemaining > 0 && b.status === 'expiring_soon'
  );
  const lowStockProducts = allProducts.filter((p) => p.stock <= p.minStock);

  const ordersByCust = new Map<number, number>();
  for (const o of allOrders.filter((x) => x.orderStatus !== 'cancelled')) {
    if (o.userId) ordersByCust.set(o.userId, (ordersByCust.get(o.userId) ?? 0) + 1);
  }
  const repeatCount = Array.from(ordersByCust.values()).filter((n) => n >= 2).length;
  const repeatPct =
    allCustomers.length > 0 ? Math.round((repeatCount / allCustomers.length) * 1000) / 10 : 0;

  const dayRevMap = new Map<string, number>();
  for (const o of validOrders) {
    const day = o.createdAt.slice(0, 10);
    dayRevMap.set(day, (dayRevMap.get(day) ?? 0) + o.totalAmount);
  }
  const chartPoints = Array.from(dayRevMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-5);
  const maxChartRev = Math.max(...chartPoints.map((p) => p[1]), 1);

  const chatSessionCount = new Set(allChats.map((c) => c.sessionId)).size;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold text-ink">Tổng quan</h1>
        <div className="inline-flex items-center rounded-full bg-white border border-line p-1 text-xs font-medium">
          <Link
            href="/admin"
            className={
              activeRange === 'all'
                ? 'px-3.5 py-1 rounded-full bg-surface text-ink font-semibold'
                : 'px-3.5 py-1 rounded-full text-muted hover:text-ink'
            }
          >
            Toàn bộ kỳ
          </Link>
          <Link
            href="/admin?range=7d"
            className={
              activeRange === '7d'
                ? 'px-3.5 py-1 rounded-full bg-surface text-ink font-semibold'
                : 'px-3.5 py-1 rounded-full text-muted hover:text-ink'
            }
          >
            01–08/12/2026
          </Link>
        </div>
      </div>

      {/* 4 Thẻ KPI chuẩn Figma 841:12963 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-line/80 p-5">
          <div className="text-sm font-medium text-ink-secondary">Tổng doanh thu</div>
          <div className="text-2xl font-bold text-primary mt-2">{formatVND(totalRevenue)}</div>
          <div className="text-xs text-muted mt-1.5">Tính trên {validOrders.length} đơn hợp lệ</div>
        </div>

        <div className="bg-white rounded-2xl border border-line/80 p-5">
          <div className="text-sm font-medium text-ink-secondary">Tổng đơn hàng</div>
          <div className="text-2xl font-bold text-primary mt-2">{scopedOrders.length}</div>
          <div className="text-xs text-muted mt-1.5">
            {scopedOrders.filter((o) => o.orderStatus === 'pending').length} đơn đang chờ xác nhận
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-line/80 p-5">
          <div className="text-sm font-medium text-ink-secondary">Giá trị đơn trung bình</div>
          <div className="text-2xl font-bold text-primary mt-2">{formatVND(avgOrder)}</div>
          <div className="text-xs text-muted mt-1.5">Thanh toán COD</div>
        </div>

        <div className="bg-white rounded-2xl border border-line/80 p-5">
          <div className="text-sm font-medium text-ink-secondary">Khách hàng mới</div>
          <div className="text-2xl font-bold text-primary mt-2">{allCustomers.length}</div>
          <div className="text-xs text-muted mt-1.5">{allProducts.length} sản phẩm đang quản lý</div>
        </div>
      </div>

      {/* Hàng 2: Biểu đồ doanh thu & Khách hàng */}
      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-line/80 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-ink">Doanh thu theo thời gian</h2>
            <Link
              href="/admin/reports"
              className="px-4 py-1.5 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-primary-hover"
            >
              Xem báo cáo
            </Link>
          </div>

          <div className="flex items-end justify-around gap-4 pt-6 min-h-[190px] border-t border-line/70">
            {chartPoints.map(([day, rev]) => {
              const barHeight = Math.max(28, Math.round((rev / maxChartRev) * 125));
              return (
                <div key={day} className="flex flex-col items-center gap-2">
                  <span className="text-xs font-medium text-ink-secondary">{formatVND(rev)}</span>
                  <div
                    className="w-14 rounded-t-lg bg-primary"
                    style={{ height: `${barHeight}px` }}
                  />
                  <span className="text-xs text-muted">{formatDateVN(day)}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-line/80 p-6 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-ink">Khách hàng</h2>
              <Link
                href="/admin/customers"
                className="text-xs font-semibold text-primary hover:underline"
              >
                Xem thêm ›
              </Link>
            </div>
            <div className="mt-4 rounded-xl bg-primary-soft/65 p-4">
              <div className="text-xs font-medium text-primary">Tỷ lệ khách hàng quay lại</div>
              <div className="text-3xl font-bold text-primary mt-1">{repeatPct}%</div>
            </div>
          </div>

          <div className="space-y-3 text-sm pt-3 border-t border-line/70">
            <div className="flex items-center justify-between">
              <span className="text-ink-secondary">Tra cứu hồ sơ</span>
              <Link href="/admin/customers" className="font-semibold text-primary hover:underline">
                Danh sách ›
              </Link>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-ink-secondary">Khách mới, thân thiết và VIP</span>
              <Link
                href="/admin/customers?tier=vip"
                className="font-semibold text-primary hover:underline whitespace-nowrap shrink-0"
              >
                Phân nhóm ›
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Hàng 3: Cần theo dõi & Mã giảm giá */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-line/80 p-6 space-y-3">
          <h2 className="text-lg font-bold text-ink">Cần theo dõi</h2>

          <div className="flex items-center justify-between py-2.5 border-b border-line/70">
            <div>
              <div className="font-semibold text-sm">Sản phẩm sắp hết hàng / Lô cận hạn</div>
              <div className="text-xs text-muted">
                {lowStockProducts.length} mặt hàng tồn thấp · {expiringBatches.length} lô sắp hết hạn
              </div>
            </div>
            <Link
              href="/admin/warehouse"
              className="text-sm font-semibold text-primary hover:underline"
            >
              Xem tồn kho ›
            </Link>
          </div>

          <div className="flex items-center justify-between py-2.5 border-b border-line/70">
            <div>
              <div className="font-semibold text-sm">Đánh giá chờ phản hồi</div>
              <div className="text-xs text-muted">
                {pendingReviews.length} nhận xét đang chờ cửa hàng phản hồi
              </div>
            </div>
            <Link
              href="/admin/reviews?status=pending"
              className="text-sm font-semibold text-primary hover:underline"
            >
              Xem đánh giá ›
            </Link>
          </div>

          <div className="flex items-center justify-between py-2">
            <div>
              <div className="font-semibold text-sm">Tin nhắn tư vấn khách hàng</div>
              <div className="text-xs text-muted">{chatSessionCount} hội thoại đang hoạt động</div>
            </div>
            <Link href="/admin/chat" className="text-sm font-semibold text-primary hover:underline">
              Xem chat ›
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-line/80 p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-ink">Mã giảm giá</h2>
            <Link
              href="/admin/promotions"
              className="text-xs font-semibold text-primary hover:underline"
            >
              Xem thêm ›
            </Link>
          </div>

          <div className="divide-y divide-line/70">
            {allVouchers.map((v) => (
              <div key={v.id} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                <div>
                  <div className="font-bold text-ink">{v.code}</div>
                  <div className="text-xs text-muted">
                    Giảm{' '}
                    {v.discountType === 'percent'
                      ? `${v.discountValue}%`
                      : formatVND(v.discountValue)}
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                    v.status === 'active'
                      ? 'bg-primary-soft/75 text-primary'
                      : v.status === 'upcoming'
                        ? 'bg-warning-soft text-[#7A6200]'
                        : 'bg-danger-soft text-danger-dark'
                  }`}
                >
                  {v.status === 'active'
                    ? 'Đang áp dụng'
                    : v.status === 'upcoming'
                      ? 'Chưa bắt đầu'
                      : 'Hết hạn'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
