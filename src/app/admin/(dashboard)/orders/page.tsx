/**
 * 🛠️ THÀNH VIÊN A — QUẢN LÝ ĐƠN HÀNG ADMIN
 * Figma Node: 194:386 (ADMIN_ Don hang)
 * Link: https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=194-386
 */

import Link from 'next/link';
import { desc, inArray } from 'drizzle-orm';
import { Search } from 'lucide-react';
import { db, orderItems, orders } from '@/db';
import { ORDER_STATUS_META, type OrderStatus } from '@/lib/constants';
import { formatDateTimeVN, formatVND } from '@/lib/format';

export const dynamic = 'force-dynamic';

type StatusFilter = 'all' | OrderStatus;

function normalizeStatusFilter(raw?: string): StatusFilter {
  if (
    raw === 'pending' ||
    raw === 'processing' ||
    raw === 'shipping' ||
    raw === 'delivered' ||
    raw === 'cancelled'
  ) {
    return raw;
  }
  return 'all';
}

function buildOrdersHref(params: {
  status: StatusFilter;
  q?: string;
  from?: string;
  to?: string;
}): string {
  const sp = new URLSearchParams();
  if (params.status !== 'all') sp.set('status', params.status);
  if (params.q) sp.set('q', params.q);
  if (params.from) sp.set('from', params.from);
  if (params.to) sp.set('to', params.to);
  const qs = sp.toString();
  return qs ? `/admin/orders?${qs}` : '/admin/orders';
}

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; from?: string; to?: string }>;
}) {
  const resolved = await searchParams;
  const activeStatus = normalizeStatusFilter(resolved.status);
  const q = (resolved.q ?? '').trim();
  const from = (resolved.from ?? '').trim();
  const to = (resolved.to ?? '').trim();

  const allOrders = await db.select().from(orders).orderBy(desc(orders.createdAt));

  const counts = {
    all: allOrders.length,
    pending: allOrders.filter((o) => o.orderStatus === 'pending').length,
    processing: allOrders.filter((o) => o.orderStatus === 'processing').length,
    shipping: allOrders.filter((o) => o.orderStatus === 'shipping').length,
    delivered: allOrders.filter((o) => o.orderStatus === 'delivered').length,
    cancelled: allOrders.filter((o) => o.orderStatus === 'cancelled').length,
  };

  const qLower = q.toLowerCase();
  const filteredOrders = allOrders.filter((order) => {
    if (activeStatus !== 'all' && order.orderStatus !== activeStatus) {
      return false;
    }
    if (qLower) {
      const matched =
        order.orderCode.toLowerCase().includes(qLower) ||
        order.receiverName.toLowerCase().includes(qLower) ||
        order.receiverPhone.toLowerCase().includes(qLower);
      if (!matched) return false;
    }
    const orderDate = order.createdAt.slice(0, 10);
    if (from && orderDate < from) return false;
    if (to && orderDate > to) return false;
    return true;
  });

  const orderIds = filteredOrders.map((o) => o.id);
  const itemsByOrderId = new Map<number, { name: string; quantity: number }[]>();

  if (orderIds.length > 0) {
    const items = await db
      .select({
        orderId: orderItems.orderId,
        itemName: orderItems.itemName,
        quantity: orderItems.quantity,
      })
      .from(orderItems)
      .where(inArray(orderItems.orderId, orderIds));

    for (const item of items) {
      const list = itemsByOrderId.get(item.orderId) ?? [];
      list.push({ name: item.itemName, quantity: item.quantity });
      itemsByOrderId.set(item.orderId, list);
    }
  }

  const tabs: { key: StatusFilter; label: string }[] = [
    { key: 'all', label: `Tất cả (${counts.all})` },
    { key: 'pending', label: `Chờ xác nhận (${counts.pending})` },
    { key: 'processing', label: `Đang xử lý (${counts.processing})` },
    { key: 'shipping', label: `Đang giao (${counts.shipping})` },
    { key: 'delivered', label: `Đã giao (${counts.delivered})` },
    { key: 'cancelled', label: `Đã hủy (${counts.cancelled})` },
  ];

  const hasFilters = activeStatus !== 'all' || q !== '' || from !== '' || to !== '';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-ink">Đơn hàng</h1>
          <p className="text-sm text-muted mt-1">
            Theo dõi, xác nhận, xuất kho giao hàng và xác nhận thu tiền COD
          </p>
        </div>
        {hasFilters && (
          <Link
            href="/admin/orders"
            className="px-4 py-2 rounded-xl border border-line bg-white text-sm font-medium text-ink-secondary hover:bg-surface"
          >
            Đặt lại bộ lọc
          </Link>
        )}
      </div>

      {/* Tabs trạng thái */}
      <div className="flex flex-wrap gap-2.5">
        {tabs.map((tab) => {
          const isActive = activeStatus === tab.key;
          return (
            <Link
              key={tab.key}
              href={buildOrdersHref({ status: tab.key, q, from, to })}
              className={
                isActive
                  ? 'px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold shadow-xs'
                  : 'px-4 py-2.5 rounded-xl bg-white border border-line text-sm font-medium text-ink-secondary hover:bg-surface'
              }
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {/* Thanh tìm kiếm & Lọc ngày */}
      <form
        method="GET"
        action="/admin/orders"
        className="bg-white rounded-2xl border border-line p-4 grid gap-3 md:grid-cols-[1fr_180px_180px_auto] items-end"
      >
        {activeStatus !== 'all' && (
          <input type="hidden" name="status" value={activeStatus} />
        )}
        <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
          Tìm kiếm đơn hàng
          <div className="relative">
            <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              name="q"
              defaultValue={q}
              placeholder="Tìm mã đơn hàng, tên khách hàng, SĐT..."
              className="w-full rounded-xl border border-line pl-9 pr-3 py-2 text-sm font-normal focus:outline-none focus:border-primary"
            />
          </div>
        </label>

        <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
          Từ ngày
          <input
            type="date"
            name="from"
            defaultValue={from}
            className="rounded-xl border border-line px-3 py-2 text-sm font-normal focus:outline-none focus:border-primary"
          />
        </label>

        <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
          Đến ngày
          <input
            type="date"
            name="to"
            defaultValue={to}
            className="rounded-xl border border-line px-3 py-2 text-sm font-normal focus:outline-none focus:border-primary"
          />
        </label>

        <button
          type="submit"
          className="rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-white hover:bg-primary-hover h-[38px]"
        >
          Lọc đơn
        </button>
      </form>

      {/* Bảng đơn hàng */}
      <div className="bg-white rounded-2xl border border-line overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-surface text-ink-secondary font-semibold border-b border-line">
            <tr>
              <th className="px-3.5 py-3 whitespace-nowrap">Mã đơn hàng</th>
              <th className="px-3.5 py-3 whitespace-nowrap">Khách hàng</th>
              <th className="px-3.5 py-3 whitespace-nowrap">Ngày đặt</th>
              <th className="px-3.5 py-3">Sản phẩm</th>
              <th className="px-3.5 py-3 whitespace-nowrap">Tổng tiền</th>
              <th className="px-3.5 py-3 whitespace-nowrap">Trạng thái</th>
              <th className="px-3.5 py-3 text-right whitespace-nowrap">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-muted">
                  Không có đơn hàng nào khớp điều kiện lọc.
                </td>
              </tr>
            ) : (
              filteredOrders.map((order) => {
                const meta = ORDER_STATUS_META[order.orderStatus as OrderStatus];
                const items = itemsByOrderId.get(order.id) ?? [];
                const itemSummary =
                  items.length > 0
                    ? items.map((i) => `${i.name} x${i.quantity}`).join(', ')
                    : '—';

                return (
                  <tr key={order.id} className="hover:bg-surface/40">
                    <td className="px-3.5 py-3.5 font-semibold text-ink whitespace-nowrap">
                      <Link
                        href={`/admin/orders/${order.orderCode}`}
                        className="text-primary hover:underline"
                      >
                        #{order.orderCode}
                      </Link>
                    </td>
                    <td className="px-3.5 py-3.5 whitespace-nowrap">
                      <div className="font-medium text-ink">{order.receiverName}</div>
                      <div className="text-xs text-muted">{order.receiverPhone}</div>
                    </td>
                    <td className="px-3.5 py-3.5 text-xs text-ink-secondary whitespace-nowrap">
                      {formatDateTimeVN(order.createdAt)}
                    </td>
                    <td className="px-3.5 py-3.5 text-ink-secondary max-w-[180px] truncate" title={itemSummary}>
                      {itemSummary}
                    </td>
                    <td className="px-3.5 py-3.5 whitespace-nowrap">
                      <div className="font-semibold text-ink">
                        {formatVND(order.totalAmount)}
                      </div>
                      <div className="text-xs text-muted">
                        {order.paymentStatus === 'paid' ? 'Đã thu COD' : 'Chưa thanh toán'}
                      </div>
                    </td>
                    <td className="px-3.5 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                    </td>
                    <td className="px-3.5 py-3.5 text-right whitespace-nowrap">
                      <Link
                        href={`/admin/orders/${order.orderCode}`}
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
