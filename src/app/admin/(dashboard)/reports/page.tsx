/**
 * 🛠️ THÀNH VIÊN A — BÁO CÁO & THỐNG KÊ
 * Figma Nodes: 809:9577 (Báo cáo kinh doanh), 809:9680 (Hàng hóa & Khách hàng)
 */

import Link from 'next/link';
import { desc, eq, inArray } from 'drizzle-orm';
import { Download } from 'lucide-react';
import { db, orderItems, orders, products, users } from '@/db';
import { ORDER_STATUS_META, type OrderStatus } from '@/lib/constants';
import { formatDateVN, formatVND } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; from?: string; to?: string }>;
}) {
  const resolved = await searchParams;
  const activeTab = resolved.tab === 'products' ? 'products' : 'sales';
  const from = (resolved.from ?? '').trim();
  const to = (resolved.to ?? '').trim();

  const [allOrders, allCustomers, allProducts] = await Promise.all([
    db.select().from(orders).orderBy(desc(orders.createdAt)),
    db.select().from(users).where(eq(users.role, 'customer')),
    db.select().from(products),
  ]);

  const filteredOrders = allOrders.filter((o) => {
    const d = o.createdAt.slice(0, 10);
    if (from && d < from) return false;
    if (to && d > to) return false;
    return true;
  });

  const validOrders = filteredOrders.filter((o) => o.orderStatus !== 'cancelled');
  const totalRevenue = validOrders.reduce((s, o) => s + o.totalAmount, 0);
  const avgOrder = validOrders.length > 0 ? Math.round(totalRevenue / validOrders.length) : 0;

  // Nhóm doanh thu theo ngày
  const revenueByDateMap = new Map<string, { date: string; revenue: number; count: number }>();
  for (const o of validOrders) {
    const day = o.createdAt.slice(0, 10);
    const cur = revenueByDateMap.get(day) ?? { date: day, revenue: 0, count: 0 };
    cur.revenue += o.totalAmount;
    cur.count += 1;
    revenueByDateMap.set(day, cur);
  }
  const dailySeries = Array.from(revenueByDateMap.values()).sort((a, b) =>
    a.date.localeCompare(b.date)
  );
  const maxDailyRevenue = Math.max(...dailySeries.map((d) => d.revenue), 1);

  // Thống kê top sản phẩm trong kỳ
  const validOrderIds = validOrders.map((o) => o.id);
  const itemStats = new Map<string, { name: string; qty: number; revenue: number }>();
  if (validOrderIds.length > 0) {
    const items = await db
      .select()
      .from(orderItems)
      .where(inArray(orderItems.orderId, validOrderIds));
    for (const it of items) {
      const prev = itemStats.get(it.itemName) ?? { name: it.itemName, qty: 0, revenue: 0 };
      prev.qty += it.quantity;
      prev.revenue += it.lineTotal;
      itemStats.set(it.itemName, prev);
    }
  }
  const topItems = Array.from(itemStats.values()).sort((a, b) => b.revenue - a.revenue);

  // Tỷ lệ khách quay lại & sản phẩm sắp hết hàng
  const ordersPerCustomer = new Map<number, number>();
  for (const o of allOrders) {
    if (o.userId && o.orderStatus !== 'cancelled') {
      ordersPerCustomer.set(o.userId, (ordersPerCustomer.get(o.userId) ?? 0) + 1);
    }
  }
  const repeatCustomers = Array.from(ordersPerCustomer.values()).filter((cnt) => cnt >= 2).length;
  const repeatRate =
    allCustomers.length > 0 ? Math.round((repeatCustomers / allCustomers.length) * 1000) / 10 : 0;

  const lowStockProducts = allProducts.filter((p) => p.stock <= p.minStock);

  const exportParams = new URLSearchParams();
  if (from) exportParams.set('from', from);
  if (to) exportParams.set('to', to);
  const exportHref = `/admin/reports/export${exportParams.toString() ? `?${exportParams.toString()}` : ''}`;

  const tabBase = (t: string) => {
    const sp = new URLSearchParams();
    sp.set('tab', t);
    if (from) sp.set('from', from);
    if (to) sp.set('to', to);
    return `/admin/reports?${sp.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-ink">Báo cáo &amp; Thống kê</h1>
          <p className="text-sm text-muted mt-1">
            Tổng hợp doanh thu, đơn hàng, sản phẩm bán chạy và xuất dữ liệu CSV
          </p>
        </div>

        <a
          href={exportHref}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          <Download className="w-4 h-4" />
          <span>Xuất báo cáo CSV</span>
        </a>
      </div>

      {/* Tabs + Bộ lọc ngày */}
      <div className="bg-white rounded-2xl border border-line p-4 flex flex-wrap items-end justify-between gap-4">
        <div className="flex gap-2">
          <Link
            href={tabBase('sales')}
            className={
              activeTab === 'sales'
                ? 'px-4 py-2 rounded-xl bg-primary text-white text-sm font-semibold'
                : 'px-4 py-2 rounded-xl border border-line text-sm font-medium text-ink-secondary hover:bg-surface'
            }
          >
            Báo cáo kinh doanh
          </Link>
          <Link
            href={tabBase('products')}
            className={
              activeTab === 'products'
                ? 'px-4 py-2 rounded-xl bg-primary text-white text-sm font-semibold'
                : 'px-4 py-2 rounded-xl border border-line text-sm font-medium text-ink-secondary hover:bg-surface'
            }
          >
            Hàng hóa &amp; Khách hàng
          </Link>
        </div>

        <form method="GET" action="/admin/reports" className="flex flex-wrap items-end gap-2.5">
          <input type="hidden" name="tab" value={activeTab} />
          <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
            Từ ngày
            <input
              type="date"
              name="from"
              defaultValue={from}
              className="rounded-xl border border-line px-3 py-1.5 text-sm font-normal"
            />
          </label>
          <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
            Đến ngày
            <input
              type="date"
              name="to"
              defaultValue={to}
              className="rounded-xl border border-line px-3 py-1.5 text-sm font-normal"
            />
          </label>
          <button
            type="submit"
            className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            Áp dụng
          </button>
          {(from || to) && (
            <Link
              href={`/admin/reports?tab=${activeTab}`}
              className="rounded-xl border border-line px-3 py-2 text-sm font-medium hover:bg-surface"
            >
              Xóa lọc
            </Link>
          )}
        </form>
      </div>

      {activeTab === 'sales' ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white rounded-2xl border border-line p-5">
              <div className="text-sm font-medium text-ink-secondary">Tổng doanh thu (hợp lệ)</div>
              <div className="text-2xl font-bold text-primary mt-2">{formatVND(totalRevenue)}</div>
              <div className="text-xs text-muted mt-1">{validOrders.length} đơn không hủy</div>
            </div>
            <div className="bg-white rounded-2xl border border-line p-5">
              <div className="text-sm font-medium text-ink-secondary">Tổng số đơn trong kỳ</div>
              <div className="text-2xl font-bold text-primary mt-2">{filteredOrders.length}</div>
              <div className="text-xs text-muted mt-1">
                {filteredOrders.filter((o) => o.orderStatus === 'cancelled').length} đơn đã hủy
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-line p-5">
              <div className="text-sm font-medium text-ink-secondary">Giá trị đơn trung bình</div>
              <div className="text-2xl font-bold text-primary mt-2">{formatVND(avgOrder)}</div>
              <div className="text-xs text-muted mt-1">Trung bình mỗi đơn hợp lệ</div>
            </div>
          </div>

          {/* Biểu đồ doanh thu theo ngày */}
          <div className="bg-white rounded-2xl border border-line p-6 space-y-4">
            <h2 className="text-lg font-bold text-ink">Doanh thu theo ngày</h2>
            {dailySeries.length === 0 ? (
              <p className="text-sm text-muted py-6 text-center">Không có dữ liệu trong kỳ lọc.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4 items-end pt-4">
                {dailySeries.map((pt) => {
                  const pct = Math.max(16, Math.round((pt.revenue / maxDailyRevenue) * 140));
                  return (
                    <div key={pt.date} className="flex flex-col items-center gap-2">
                      <span className="text-xs font-semibold text-ink">
                        {formatVND(pt.revenue)}
                      </span>
                      <div
                        className="w-14 rounded-t-xl bg-primary transition-all"
                        style={{ height: `${pct}px` }}
                        title={`${formatDateVN(pt.date)}: ${pt.count} đơn`}
                      />
                      <div className="text-center">
                        <div className="text-xs font-medium text-ink-secondary">
                          {formatDateVN(pt.date)}
                        </div>
                        <div className="text-[11px] text-muted">{pt.count} đơn</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Bảng chi tiết đơn hàng trong báo cáo */}
          <div className="bg-white rounded-2xl border border-line overflow-x-auto">
            <div className="px-5 py-3.5 border-b border-line font-bold text-sm text-ink">
              Chi tiết đơn hàng trong kỳ ({filteredOrders.length})
            </div>
            <table className="w-full text-sm text-left">
              <thead className="bg-surface text-ink-secondary font-semibold border-b border-line">
                <tr>
                  <th className="px-4 py-3">Mã đơn</th>
                  <th className="px-4 py-3">Khách hàng</th>
                  <th className="px-4 py-3">Ngày đặt</th>
                  <th className="px-4 py-3 text-right">Tổng tiền</th>
                  <th className="px-4 py-3">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredOrders.map((o) => {
                  const meta = ORDER_STATUS_META[o.orderStatus as OrderStatus];
                  return (
                    <tr key={o.id}>
                      <td className="px-4 py-3 font-semibold">#{o.orderCode}</td>
                      <td className="px-4 py-3">{o.receiverName}</td>
                      <td className="px-4 py-3 text-xs text-muted">{formatDateVN(o.createdAt)}</td>
                      <td className="px-4 py-3 text-right font-semibold">
                        {formatVND(o.totalAmount)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white rounded-2xl border border-line p-5">
              <div className="text-sm font-medium text-ink-secondary">Khách hàng thành viên</div>
              <div className="text-2xl font-bold text-primary mt-2">{allCustomers.length}</div>
              <div className="text-xs text-muted mt-1">Tài khoản đang hoạt động</div>
            </div>
            <div className="bg-white rounded-2xl border border-line p-5">
              <div className="text-sm font-medium text-ink-secondary">Tỷ lệ khách quay lại</div>
              <div className="text-2xl font-bold text-primary mt-2">{repeatRate}%</div>
              <div className="text-xs text-muted mt-1">{repeatCustomers} khách mua từ 2 đơn trở lên</div>
            </div>
            <div className="bg-white rounded-2xl border border-line p-5">
              <div className="text-sm font-medium text-ink-secondary">Sản phẩm cần nhập thêm</div>
              <div className="text-2xl font-bold text-danger-dark mt-2">
                {lowStockProducts.length} mặt hàng
              </div>
              <div className="text-xs text-muted mt-1">Tồn kho thấp hơn hoặc bằng ngưỡng tối thiểu</div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-line overflow-x-auto">
            <div className="px-5 py-3.5 border-b border-line font-bold text-sm text-ink">
              Sản phẩm / Combo bán chạy theo đơn hàng
            </div>
            <table className="w-full text-sm text-left">
              <thead className="bg-surface text-ink-secondary font-semibold border-b border-line">
                <tr>
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">Tên mặt hàng</th>
                  <th className="px-4 py-3 text-right">Đã bán</th>
                  <th className="px-4 py-3 text-right">Doanh thu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {topItems.map((it, idx) => (
                  <tr key={it.name}>
                    <td className="px-4 py-3 font-bold text-primary">{idx + 1}</td>
                    <td className="px-4 py-3 font-medium">{it.name}</td>
                    <td className="px-4 py-3 text-right font-semibold">{it.qty}</td>
                    <td className="px-4 py-3 text-right font-semibold text-primary">
                      {formatVND(it.revenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
