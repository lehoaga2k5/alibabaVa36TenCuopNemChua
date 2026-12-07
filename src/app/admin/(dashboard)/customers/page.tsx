/**
 * 🛠️ THÀNH VIÊN A — QUẢN LÝ KHÁCH HÀNG (CRM)
 * Figma Node: 835:11334 (ADMIN_dskhachhang)
 */

import Link from 'next/link';
import { asc, eq } from 'drizzle-orm';
import { Search } from 'lucide-react';
import { db, orders, users } from '@/db';
import { CUSTOMER_TIER_META } from '@/lib/constants';
import { formatVND } from '@/lib/format';

export const dynamic = 'force-dynamic';

type TierFilter = 'all' | 'new' | 'loyal' | 'vip';

function normalizeTier(raw?: string): TierFilter {
  if (raw === 'new' || raw === 'loyal' || raw === 'vip') return raw;
  return 'all';
}

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ tier?: string; q?: string }>;
}) {
  const resolved = await searchParams;
  const activeTier = normalizeTier(resolved.tier);
  const q = (resolved.q ?? '').trim();

  const [customerList, allOrders] = await Promise.all([
    db.select().from(users).where(eq(users.role, 'customer')).orderBy(asc(users.code)),
    db.select().from(orders),
  ]);

  const statsByUserId = new Map<number, { orderCount: number; deliveredSpend: number }>();
  for (const order of allOrders) {
    if (!order.userId) continue;
    const prev = statsByUserId.get(order.userId) ?? { orderCount: 0, deliveredSpend: 0 };
    prev.orderCount += 1;
    if (order.orderStatus === 'delivered') {
      prev.deliveredSpend += order.totalAmount;
    }
    statsByUserId.set(order.userId, prev);
  }

  const tierCounts = {
    all: customerList.length,
    new: customerList.filter((c) => c.tier === 'new').length,
    loyal: customerList.filter((c) => c.tier === 'loyal').length,
    vip: customerList.filter((c) => c.tier === 'vip').length,
  };

  const qLower = q.toLowerCase();
  const filtered = customerList.filter((c) => {
    if (activeTier !== 'all' && c.tier !== activeTier) return false;
    if (!qLower) return true;
    return (
      c.code.toLowerCase().includes(qLower) ||
      c.fullName.toLowerCase().includes(qLower) ||
      c.phone.toLowerCase().includes(qLower) ||
      c.email.toLowerCase().includes(qLower)
    );
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-ink">Danh sách khách hàng</h1>
        <p className="text-sm text-muted mt-1">
          Theo dõi phân nhóm khách hàng, số đơn đã đặt và tổng chi tiêu từ đơn giao thành công
        </p>
      </div>

      {/* 4 Thẻ thống kê CRM chuẩn Figma 835:11334 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-line p-5">
          <div className="text-sm text-ink-secondary font-medium">Tổng khách hàng</div>
          <div className="text-2xl font-bold text-primary mt-1.5">{tierCounts.all}</div>
          <div className="text-xs text-muted mt-1">Trong danh sách thành viên</div>
        </div>
        <div className="bg-white rounded-2xl border border-line p-5">
          <div className="text-sm text-ink-secondary font-medium">Khách mới</div>
          <div className="text-2xl font-bold text-primary mt-1.5">{tierCounts.new}</div>
          <div className="text-xs text-muted mt-1">Mới đăng ký hoặc đặt đơn đầu</div>
        </div>
        <div className="bg-white rounded-2xl border border-line p-5">
          <div className="text-sm text-ink-secondary font-medium">Khách thân thiết</div>
          <div className="text-2xl font-bold text-primary mt-1.5">{tierCounts.loyal}</div>
          <div className="text-xs text-muted mt-1">Đã mua nhiều lần</div>
        </div>
        <div className="bg-white rounded-2xl border border-line p-5">
          <div className="text-sm text-ink-secondary font-medium">Khách VIP</div>
          <div className="text-2xl font-bold text-primary mt-1.5">{tierCounts.vip}</div>
          <div className="text-xs text-muted mt-1">Nhóm khách ưu tiên</div>
        </div>
      </div>

      {/* Bộ lọc tìm kiếm + Nhóm khách hàng */}
      <form
        method="GET"
        action="/admin/customers"
        className="bg-white rounded-2xl border border-line p-4 flex flex-wrap gap-3 items-center justify-between"
      >
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: 'all', label: `Tất cả (${tierCounts.all})` },
              { key: 'new', label: `Khách mới (${tierCounts.new})` },
              { key: 'loyal', label: `Thân thiết (${tierCounts.loyal})` },
              { key: 'vip', label: `VIP (${tierCounts.vip})` },
            ] as const
          ).map((tab) => (
            <Link
              key={tab.key}
              href={
                tab.key === 'all' && !q
                  ? '/admin/customers'
                  : `/admin/customers?tier=${tab.key}${q ? `&q=${encodeURIComponent(q)}` : ''}`
              }
              className={
                activeTier === tab.key
                  ? 'px-3.5 py-2 rounded-xl bg-primary text-white text-xs font-semibold'
                  : 'px-3.5 py-2 rounded-xl border border-line text-xs font-medium text-ink-secondary hover:bg-surface'
              }
            >
              {tab.label}
            </Link>
          ))}
        </div>

        <div className="flex gap-2">
          {activeTier !== 'all' && <input type="hidden" name="tier" value={activeTier} />}
          <div className="relative">
            <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              name="q"
              defaultValue={q}
              placeholder="Tìm tên, mã KH, SĐT..."
              className="rounded-xl border border-line pl-9 pr-3 py-2 text-sm w-64"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            Tìm
          </button>
        </div>
      </form>

      {/* Bảng khách hàng */}
      <div className="bg-white rounded-2xl border border-line overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-surface text-ink-secondary font-semibold border-b border-line">
            <tr>
              <th className="px-4 py-3.5">Mã khách hàng</th>
              <th className="px-4 py-3.5">Họ tên &amp; Liên hệ</th>
              <th className="px-4 py-3.5">Nhóm khách hàng</th>
              <th className="px-4 py-3.5 text-center">Số đơn hàng</th>
              <th className="px-4 py-3.5 text-right">Tổng chi tiêu (đã giao)</th>
              <th className="px-4 py-3.5 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted">
                  Không tìm thấy khách hàng phù hợp.
                </td>
              </tr>
            ) : (
              filtered.map((customer) => {
                const stats = statsByUserId.get(customer.id) ?? {
                  orderCount: 0,
                  deliveredSpend: 0,
                };
                const tierMeta = CUSTOMER_TIER_META[customer.tier];
                return (
                  <tr key={customer.id} className="hover:bg-surface/40">
                    <td className="px-4 py-3.5 font-mono font-bold text-primary">
                      {customer.code}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-ink">{customer.fullName}</div>
                      <div className="text-xs text-muted">
                        {customer.phone} · {customer.email}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${tierMeta.badgeClass}`}
                      >
                        {tierMeta.label}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-center font-semibold">{stats.orderCount}</td>
                    <td className="px-4 py-3.5 text-right font-semibold text-ink">
                      {formatVND(stats.deliveredSpend)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Link
                        href={`/admin/customers/${customer.code}`}
                        className="inline-flex items-center px-3 py-1.5 rounded-lg border border-line text-xs font-semibold hover:bg-surface"
                      >
                        Chi tiết ›
                      </Link>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
