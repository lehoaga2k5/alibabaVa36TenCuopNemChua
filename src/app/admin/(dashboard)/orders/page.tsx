/**
 * 🛠️ THÀNH VIÊN A — QUẢN LÝ ĐƠN HÀNG ADMIN (Màn hình từ link Figma bạn gửi)
 * Figma Node: 194:386 (ADMIN_ Don hang)
 * Link: https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=194-386
 * Đã chuẩn hóa: Sửa nhãn cột 1 thành "Mã đơn hàng", thêm cột "Ngày đặt", tab "Đang giao" & cột "Thao tác".
 */

import Link from 'next/link';
import { db, orders } from '@/db';
import { ORDER_STATUS_META, type OrderStatus } from '@/lib/constants';
import { formatDateTimeVN, formatVND } from '@/lib/format';
import { desc } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

export default async function AdminOrdersPage() {
  const orderList = await db.select().from(orders).orderBy(desc(orders.createdAt));

  const counts = {
    all: orderList.length,
    pending: orderList.filter((o) => o.orderStatus === 'pending').length,
    processing: orderList.filter((o) => o.orderStatus === 'processing').length,
    shipping: orderList.filter((o) => o.orderStatus === 'shipping').length,
    delivered: orderList.filter((o) => o.orderStatus === 'delivered').length,
    cancelled: orderList.filter((o) => o.orderStatus === 'cancelled').length,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-ink">Đơn hàng</h1>
        <span className="text-xs text-muted">
          Figma Node: 194:386 (Bản khung sẵn sàng mở rộng bộ lọc & phân trang)
        </span>
      </div>

      {/* Các tab trạng thái có số lượng tính tự động khớp 100% */}
      <div className="flex flex-wrap gap-3">
        {[
          { key: 'all', label: `Tất cả (${counts.all})`, active: true },
          { key: 'pending', label: `Chờ xác nhận (${counts.pending})` },
          { key: 'processing', label: `Đang xử lý (${counts.processing})` },
          { key: 'shipping', label: `Đang giao (${counts.shipping})` },
          { key: 'delivered', label: `Đã giao (${counts.delivered})` },
          { key: 'cancelled', label: `Đã hủy (${counts.cancelled})` },
        ].map((tab) => (
          <span
            key={tab.key}
            className={
              tab.active
                ? 'px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold'
                : 'px-5 py-2.5 rounded-xl bg-white border border-line text-sm font-medium text-ink-secondary'
            }
          >
            {tab.label}
          </span>
        ))}
      </div>

      {/* Bảng đơn hàng đã fix lỗi nhãn cột của Figma */}
      <div className="bg-white rounded-2xl border border-line overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-surface text-ink-secondary font-semibold border-b border-line">
            <tr>
              <th className="px-5 py-3.5">Mã đơn hàng</th>
              <th className="px-5 py-3.5">Khách hàng</th>
              <th className="px-5 py-3.5">Ngày đặt</th>
              <th className="px-5 py-3.5">Tổng tiền</th>
              <th className="px-5 py-3.5">Trạng thái</th>
              <th className="px-5 py-3.5 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {orderList.map((order) => {
              const meta = ORDER_STATUS_META[order.orderStatus as OrderStatus];
              return (
                <tr key={order.id} className="hover:bg-surface/40">
                  <td className="px-5 py-4 font-semibold text-ink">#{order.orderCode}</td>
                  <td className="px-5 py-4">
                    <div className="font-medium text-ink">{order.receiverName}</div>
                    <div className="text-xs text-muted">{order.receiverPhone}</div>
                  </td>
                  <td className="px-5 py-4 text-ink-secondary">
                    {formatDateTimeVN(order.createdAt)}
                  </td>
                  <td className="px-5 py-4 font-semibold text-ink">
                    {formatVND(order.totalAmount)}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Link
                      href={`/admin/orders/${order.orderCode}`}
                      className="px-3 py-1.5 rounded-lg border border-line text-xs font-semibold hover:bg-surface"
                    >
                      Chi tiết ›
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
