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
    <div className="space-y-5">
      <h1 className="text-3xl font-bold text-ink">Danh sách khách hàng</h1>

      {/* Thanh tiêu đề pill chuẩn Figma 835:11334 */}
      <div className="bg-white rounded-2xl border border-line/80 p-1.5">
        <span className="inline-block px-5 py-2 rounded-xl bg-primary-soft/75 text-primary text-sm font-semibold">
          Danh sách khách hàng
        </span>
      </div>

      {/* 4 Thẻ thống kê CRM chuẩn Figma 835:11334 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-line/80 p-5">
          <div className="text-sm text-ink-secondary font-medium">Tổng khách hàng</div>
          <div className="text-2xl font-bold text-primary mt-1.5">{tierCounts.all}</div>
          <div className="text-xs text-muted mt-1">Trong danh sách</div>
        </div>
        <div className="bg-white rounded-2xl border border-line/80 p-5">
          <div className="text-sm text-ink-secondary font-medium">Khách mới</div>
          <div className="text-2xl font-bold text-primary mt-1.5">{tierCounts.new}</div>
          <div className="text-xs text-muted mt-1">Mới đăng ký hoặc đặt đơn đầu</div>
        </div>
        <div className="bg-white rounded-2xl border border-line/80 p-5">
          <div className="text-sm text-ink-secondary font-medium">Khách thân thiết</div>
          <div className="text-2xl font-bold text-primary mt-1.5">{tierCounts.loyal}</div>
          <div className="text-xs text-muted mt-1">Đã mua nhiều lần</div>
        </div>
        <div className="bg-white rounded-2xl border border-line/80 p-5">
          <div className="text-sm text-ink-secondary font-medium">Khách VIP</div>
          <div className="text-2xl font-bold text-primary mt-1.5">{tierCounts.vip}</div>
          <div className="text-xs text-muted mt-1">Nhóm khách ưu tiên</div>
        </div>
      </div>

      {/* Bộ lọc tìm kiếm + Nhóm khách hàng */}
      <form
        method="GET"
        action="/admin/customers"
        className="bg-white rounded-2xl border border-line/80 p-3.5 flex flex-wrap gap-3 items-center justify-between"
      >
        <div className="relative flex-1 min-w-[260px]">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            name="q"
            defaultValue={q}
            placeholder="Tìm theo tên, mã hoặc số điện thoại..."
            className="w-full rounded-xl border border-line pl-9 pr-3 py-2 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            name="tier"
            defaultValue={activeTier}
            className="rounded-xl border border-line bg-white px-3.5 py-2 text-sm"
            aria-label="Lọc nhóm khách hàng"
          >
            <option value="all">Tất cả nhóm khách hàng ({tierCounts.all})</option>
            <option value="new">Khách mới ({tierCounts.new})</option>
            <option value="loyal">Khách thân thiết ({tierCounts.loyal})</option>
            <option value="vip">Khách VIP ({tierCounts.vip})</option>
          </select>
          <button
            type="submit"
            className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            Lọc
          </button>
        </div>
      </form>

      {/* Bảng khách hàng */}
      <div className="bg-white rounded-2xl border border-line/80 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-surface/70 text-ink-secondary font-semibold border-b border-line">
            <tr>
              <th className="px-4 py-3.5 whitespace-nowrap">Mã KH</th>
              <th className="px-4 py-3.5">Khách hàng</th>
              <th className="px-4 py-3.5 whitespace-nowrap">Nhóm khách hàng</th>
              <th className="px-4 py-3.5 text-center whitespace-nowrap">Số đơn hàng</th>
              <th className="px-4 py-3.5 text-right whitespace-nowrap">Tổng chi tiêu</th>
              <th className="px-4 py-3.5 text-right whitespace-nowrap">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/80">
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
                    <td className="px-4 py-3.5 font-mono font-semibold text-ink whitespace-nowrap">
                      {customer.code}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-ink whitespace-nowrap">
                        {customer.fullName}
                      </div>
                      <div className="text-xs text-muted whitespace-nowrap">
                        {customer.phone} · {customer.email}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-block whitespace-nowrap px-3 py-1 rounded-full text-xs font-semibold ${tierMeta.badgeClass}`}
                      >
                        {tierMeta.label}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-center font-semibold whitespace-nowrap">
                      {stats.orderCount}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-ink whitespace-nowrap">
                      {formatVND(stats.deliveredSpend)}
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <Link
                        href={`/admin/customers/${customer.code}`}
                        className="inline-flex items-center whitespace-nowrap px-3.5 py-1.5 rounded-lg border border-primary/40 text-primary text-xs font-semibold hover:bg-primary-soft/30"
                      >
                        Chi tiết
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
