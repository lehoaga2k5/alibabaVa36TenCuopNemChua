/**
 * 🛠️ THÀNH VIÊN A — BÁO CÁO & THỐNG KÊ
 * Figma Nodes: 809:9577 (Báo cáo kinh doanh), 809:9680 (Hàng hóa & Khách hàng)
 */

import Link from 'next/link';
import { desc, eq, inArray } from 'drizzle-orm';
import { Download } from 'lucide-react';
import { db, orderItems, orders, products, users } from '@/db';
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

  const seriesMap = new Map<string, { date: string; revenue: number; count: number }>();
  for (const o of validOrders) {
    const day = o.createdAt.slice(0, 10);
    const cur = seriesMap.get(day) ?? { date: day, revenue: 0, count: 0 };
    cur.revenue += o.totalAmount;
    cur.count += 1;
    seriesMap.set(day, cur);
  }
  const dailySeries = Array.from(seriesMap.values()).sort((a, b) => a.date.localeCompare(b.date));
  const maxDailyRevenue = Math.max(...dailySeries.map((d) => d.revenue), 1);
  const maxDailyOrders = Math.max(...dailySeries.map((d) => d.count), 1);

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
  const top3SumQty = topItems.slice(0, 3).reduce((s, i) => s + i.qty, 0);
  const top3SumRev = topItems.slice(0, 3).reduce((s, i) => s + i.revenue, 0);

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
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold text-ink">Báo cáo &amp; Thống kê</h1>

        <form method="GET" action="/admin/reports" className="flex flex-wrap items-center gap-2">
          <input type="hidden" name="tab" value={activeTab} />
          <input
            type="date"
            name="from"
            defaultValue={from}
            aria-label="Từ ngày"
            className="rounded-full border border-line bg-white px-3.5 py-1.5 text-xs"
          />
          <span className="text-xs text-muted">→</span>
          <input
            type="date"
            name="to"
            defaultValue={to}
            aria-label="Đến ngày"
            className="rounded-full border border-line bg-white px-3.5 py-1.5 text-xs"
          />
          <button
            type="submit"
            className="rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-white hover:bg-primary-hover"
          >
            Lọc kỳ
          </button>
          {(from || to) && (
            <Link
              href={`/admin/reports?tab=${activeTab}`}
              className="rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium hover:bg-surface"
            >
              Xóa
            </Link>
          )}
        </form>
      </div>

      {/* Segmented Tab Bar chuẩn Figma 809:9577 */}
      <div className="bg-white rounded-2xl border border-line/80 p-1.5 grid grid-cols-2 gap-1.5">
        <Link
          href={tabBase('sales')}
          className={
            activeTab === 'sales'
              ? 'py-2 rounded-xl bg-primary-soft/75 text-primary text-sm font-semibold text-center'
              : 'py-2 rounded-xl text-ink-secondary text-sm font-medium text-center hover:bg-surface'
          }
        >
          Báo cáo kinh doanh
        </Link>
        <Link
          href={tabBase('products')}
          className={
            activeTab === 'products'
              ? 'py-2 rounded-xl bg-primary-soft/75 text-primary text-sm font-semibold text-center'
              : 'py-2 rounded-xl text-ink-secondary text-sm font-medium text-center hover:bg-surface'
          }
        >
          Hàng hóa &amp; Khách hàng
        </Link>
      </div>

      {activeTab === 'sales' ? (
        <div className="space-y-5">
          {/* 3 Thẻ KPI */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl border border-line/80 p-5">
              <div className="text-sm font-medium text-ink-secondary">Tổng doanh thu</div>
              <div className="text-2xl font-bold text-primary mt-2">{formatVND(totalRevenue)}</div>
              <div className="text-xs text-muted mt-1">{validOrders.length} đơn hợp lệ</div>
            </div>
            <div className="bg-white rounded-2xl border border-line/80 p-5">
              <div className="text-sm font-medium text-ink-secondary">Tổng đơn hàng</div>
              <div className="text-2xl font-bold text-primary mt-2">{filteredOrders.length}</div>
              <div className="text-xs text-muted mt-1">
                {filteredOrders.filter((o) => o.orderStatus === 'cancelled').length} đơn đã hủy
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-line/80 p-5">
              <div className="text-sm font-medium text-ink-secondary">Giá trị đơn trung bình</div>
              <div className="text-2xl font-bold text-primary mt-2">{formatVND(avgOrder)}</div>
              <div className="text-xs text-muted mt-1">Trung bình mỗi đơn hợp lệ</div>
            </div>
          </div>

          {/* 2 Biểu đồ cạnh nhau chuẩn Figma 809:9577 */}
          <div className="grid lg:grid-cols-2 gap-5">
            <div className="bg-white rounded-2xl border border-line/80 p-6 space-y-4">
              <h2 className="text-base font-bold text-ink">Doanh thu theo thời gian</h2>
              {dailySeries.length === 0 ? (
                <p className="text-sm text-muted py-8 text-center">Không có dữ liệu.</p>
              ) : (
                <div className="flex items-end justify-around gap-3 pt-6 min-h-[190px]">
                  {dailySeries.map((pt) => {
                    const h = Math.max(24, Math.round((pt.revenue / maxDailyRevenue) * 130));
                    return (
                      <div key={pt.date} className="flex flex-col items-center gap-2">
                        <span className="text-[11px] font-medium text-ink-secondary">
                          {formatVND(pt.revenue)}
                        </span>
                        <div className="w-11 rounded-t-lg bg-primary" style={{ height: `${h}px` }} />
                        <span className="text-xs text-muted">{formatDateVN(pt.date)}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-line/80 p-6 space-y-4">
              <h2 className="text-base font-bold text-ink">Đơn hàng theo thời gian</h2>
              {dailySeries.length === 0 ? (
                <p className="text-sm text-muted py-8 text-center">Không có dữ liệu.</p>
              ) : (
                <div className="flex items-end justify-around gap-3 pt-6 min-h-[190px]">
                  {dailySeries.map((pt) => {
                    const h = Math.max(24, Math.round((pt.count / maxDailyOrders) * 130));
                    return (
                      <div key={pt.date} className="flex flex-col items-center gap-2">
                        <span className="text-[11px] font-medium text-ink-secondary">
                          {pt.count} đơn
                        </span>
                        <div className="w-11 rounded-t-lg bg-primary" style={{ height: `${h}px` }} />
                        <span className="text-xs text-muted">{formatDateVN(pt.date)}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Thanh Xuất báo cáo dưới đáy chuẩn Figma 809:9577 */}
          <div className="bg-white rounded-2xl border border-line/80 p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="font-bold text-base text-ink">
                Xuất báo cáo tài chính và bán hàng
              </div>
              <div className="text-xs text-muted mt-0.5">
                Tải file CSV (UTF-8) tổng hợp toàn bộ đơn hàng và doanh thu trong kỳ đã chọn
              </div>
            </div>

            <a
              href={exportHref}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              <Download className="w-4 h-4" />
              <span>Xuất báo cáo CSV</span>
            </a>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl border border-line/80 p-5">
              <div className="text-sm font-medium text-ink-secondary">Khách hàng thành viên</div>
              <div className="text-2xl font-bold text-primary mt-2">{allCustomers.length}</div>
              <div className="text-xs text-muted mt-1">Tài khoản đang hoạt động</div>
            </div>
            <div className="bg-white rounded-2xl border border-line/80 p-5">
              <div className="text-sm font-medium text-ink-secondary">Tỷ lệ khách quay lại</div>
              <div className="text-2xl font-bold text-primary mt-2">{repeatRate}%</div>
              <div className="text-xs text-muted mt-1">{repeatCustomers} khách mua từ 2 đơn trở lên</div>
            </div>
            <div className="bg-white rounded-2xl border border-line/80 p-5">
              <div className="text-sm font-medium text-ink-secondary">Sản phẩm sắp hết hàng</div>
              <div className="text-2xl font-bold text-danger-dark mt-2">
                {lowStockProducts.length} mặt hàng
              </div>
              <div className="text-xs text-muted mt-1">Cần bổ sung tồn kho</div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-line/80 overflow-x-auto">
            <div className="px-5 py-4 border-b border-line/70 flex items-center justify-between">
              <span className="font-bold text-base text-ink">Sản phẩm bán chạy</span>
              <span className="text-xs text-muted">
                Top 3: {top3SumQty} sản phẩm · {formatVND(top3SumRev)}
              </span>
            </div>
            <table className="w-full text-sm text-left">
              <thead className="bg-surface text-ink-secondary font-semibold border-b border-line/70">
                <tr>
                  <th className="px-5 py-3">#</th>
                  <th className="px-5 py-3">Tên sản phẩm / Combo</th>
                  <th className="px-5 py-3 text-right">Đã bán</th>
                  <th className="px-5 py-3 text-right">Doanh thu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/70">
                {topItems.map((it, idx) => (
                  <tr key={it.name}>
                    <td className="px-5 py-3.5 font-bold text-primary">{idx + 1}</td>
                    <td className="px-5 py-3.5 font-medium text-ink">{it.name}</td>
                    <td className="px-5 py-3.5 text-right font-semibold">{it.qty}</td>
                    <td className="px-5 py-3.5 text-right font-semibold text-primary">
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
