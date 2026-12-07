/**
 * 🛠️ THÀNH VIÊN A — CHI TIẾT & XỬ LÝ ĐƠN HÀNG ADMIN
 * Figma Nodes: 309:1088 (Chờ xác nhận), 417:2737 (Đang xử lý), 845:15500 (Đã giao)
 */

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { asc, desc, eq, like } from 'drizzle-orm';
import { ArrowLeft, ClipboardList, MapPin, PackageCheck, Phone, Truck, User } from 'lucide-react';
import { OrderActions } from '@/components/admin/order-actions';
import {
  db,
  inventoryBatches,
  inventoryTransactions,
  orderItems,
  orders,
  orderStatusLogs,
  products,
} from '@/db';
import { ORDER_STATUS_META, type OrderStatus } from '@/lib/constants';
import { formatDateTimeVN, formatDateVN, formatVND } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const normalizedCode = decodeURIComponent(code).replace(/^#/, '').trim();

  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.orderCode, normalizedCode))
    .limit(1);

  if (!order) {
    notFound();
  }

  const [items, logs, stockExports] = await Promise.all([
    db.select().from(orderItems).where(eq(orderItems.orderId, order.id)),
    db
      .select()
      .from(orderStatusLogs)
      .where(eq(orderStatusLogs.orderId, order.id))
      .orderBy(asc(orderStatusLogs.createdAt), asc(orderStatusLogs.id)),
    db
      .select({
        id: inventoryTransactions.id,
        quantityChange: inventoryTransactions.quantityChange,
        note: inventoryTransactions.note,
        createdAt: inventoryTransactions.createdAt,
        batchCode: inventoryBatches.batchCode,
        expiryDate: inventoryBatches.expiryDate,
        productName: products.name,
      })
      .from(inventoryTransactions)
      .leftJoin(inventoryBatches, eq(inventoryTransactions.batchId, inventoryBatches.id))
      .innerJoin(products, eq(inventoryTransactions.productId, products.id))
      .where(like(inventoryTransactions.note, `%#${order.orderCode}%`))
      .orderBy(desc(inventoryTransactions.id)),
  ]);

  const statusMeta = ORDER_STATUS_META[order.orderStatus as OrderStatus];

  return (
    <div className="space-y-6">
      {/* Header chi tiết đơn hàng */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/orders"
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-line bg-white hover:bg-surface"
            aria-label="Quay lại danh sách đơn hàng"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-ink">Chi tiết đơn hàng</h1>
            <p className="text-sm text-muted mt-0.5">
              Mã đơn hàng: <strong className="text-ink">#{order.orderCode}</strong> · Ngày đặt:{' '}
              {formatDateTimeVN(order.createdAt)}
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center px-4 py-1.5 rounded-full text-sm font-semibold ${statusMeta.badgeClass}`}
        >
          {statusMeta.label}
        </span>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 items-start">
        {/* Cột trái: Sản phẩm + Tổng tiền + Lịch sử */}
        <div className="lg:col-span-2 space-y-6">
          {/* Bảng sản phẩm */}
          <div className="bg-white rounded-2xl border border-line overflow-hidden">
            <div className="px-6 py-4 border-b border-line flex items-center gap-2 font-bold text-ink">
              <ClipboardList className="w-5 h-5 text-primary" />
              <span>Danh sách sản phẩm ({items.length})</span>
            </div>

            <table className="w-full text-sm text-left">
              <thead className="bg-surface text-ink-secondary font-semibold border-b border-line">
                <tr>
                  <th className="px-6 py-3">Sản phẩm</th>
                  <th className="px-4 py-3 text-right">Đơn giá</th>
                  <th className="px-4 py-3 text-center">Số lượng</th>
                  <th className="px-6 py-3 text-right">Thành tiền</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-6 py-4 font-medium text-ink">{item.itemName}</td>
                    <td className="px-4 py-4 text-right text-ink-secondary">
                      {formatVND(item.unitPrice)}
                    </td>
                    <td className="px-4 py-4 text-center font-medium">{item.quantity}</td>
                    <td className="px-6 py-4 text-right font-semibold text-ink">
                      {formatVND(item.lineTotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Tóm tắt thanh toán */}
            <div className="border-t border-line px-6 py-5 bg-surface/30 space-y-2.5 text-sm">
              <div className="flex justify-between text-ink-secondary">
                <span>Tạm tính</span>
                <span className="font-medium text-ink">{formatVND(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-ink-secondary">
                <span>Phí giao hàng</span>
                <span className="font-medium text-ink">{formatVND(order.shippingFee)}</span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-success">
                  <span>
                    Giảm giá {order.voucherCode ? `(${order.voucherCode})` : ''}
                  </span>
                  <span className="font-medium">- {formatVND(order.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between items-center rounded-xl bg-primary-soft/50 px-4 py-3 mt-2">
                <span className="font-bold text-base text-ink">Tổng thanh toán</span>
                <span className="font-bold text-lg text-primary">
                  {formatVND(order.totalAmount)}
                </span>
              </div>
            </div>
          </div>

          {/* Lịch sử trạng thái đơn hàng */}
          <div className="bg-white rounded-2xl border border-line p-6 space-y-4">
            <div className="font-bold text-base text-ink flex items-center gap-2">
              <Truck className="w-5 h-5 text-primary" />
              <span>Lịch sử xử lý & giao hàng</span>
            </div>

            {logs.length === 0 ? (
              <p className="text-sm text-muted">Chưa có nhật ký trạng thái.</p>
            ) : (
              <ol className="space-y-4">
                {logs.map((log, idx) => {
                  const meta =
                    ORDER_STATUS_META[log.status as OrderStatus] ?? {
                      label: log.status,
                      badgeClass: 'bg-surface text-ink',
                    };
                  const isLatest = idx === logs.length - 1;
                  return (
                    <li key={log.id} className="flex gap-3.5 items-start">
                      <span
                        className={`mt-1 w-3 h-3 rounded-full shrink-0 ${
                          isLatest ? 'bg-primary ring-4 ring-primary-soft/70' : 'bg-line'
                        }`}
                      />
                      <div className="flex-1 text-sm">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-ink">{meta.label}</span>
                          <span className="text-xs text-muted">
                            {formatDateTimeVN(log.createdAt)}
                          </span>
                        </div>
                        {log.note && (
                          <p className="text-ink-secondary text-xs mt-0.5 leading-relaxed">
                            {log.note}
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>

          {/* Chi tiết xuất kho FEFO (nếu đơn đã xuất kho) */}
          {stockExports.length > 0 && (
            <div className="bg-white rounded-2xl border border-line p-6 space-y-3">
              <div className="font-bold text-base text-ink flex items-center gap-2">
                <PackageCheck className="w-5 h-5 text-primary" />
                <span>Lô hàng đã xuất kho (FEFO)</span>
              </div>
              <div className="overflow-x-auto rounded-xl border border-line">
                <table className="w-full text-sm text-left">
                  <thead className="bg-surface text-ink-secondary font-semibold">
                    <tr>
                      <th className="px-4 py-2.5">Sản phẩm</th>
                      <th className="px-4 py-2.5">Mã lô</th>
                      <th className="px-4 py-2.5">Hạn sử dụng</th>
                      <th className="px-4 py-2.5 text-right">Số lượng xuất</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {stockExports.map((tx) => (
                      <tr key={tx.id}>
                        <td className="px-4 py-2.5 font-medium">{tx.productName}</td>
                        <td className="px-4 py-2.5 font-mono text-xs">
                          {tx.batchCode ?? '—'}
                        </td>
                        <td className="px-4 py-2.5">
                          {tx.expiryDate ? formatDateVN(tx.expiryDate) : '—'}
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold text-danger-dark">
                          {tx.quantityChange}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Cột phải: Thao tác + Thông tin khách + Thanh toán */}
        <div className="space-y-6">
          <OrderActions
            orderId={order.id}
            orderStatus={order.orderStatus as OrderStatus}
            paymentStatus={order.paymentStatus}
          />

          <div className="bg-white rounded-2xl border border-line p-5 space-y-3 text-sm">
            <div className="font-bold text-base text-ink flex items-center gap-2">
              <User className="w-4 h-4 text-primary" />
              <span>Thông tin khách hàng</span>
            </div>
            <div className="space-y-2 text-ink-secondary">
              <div>
                <span className="text-muted">Họ tên:</span>{' '}
                <strong className="text-ink">{order.receiverName}</strong>
              </div>
              <div className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-muted" />
                <span>{order.receiverPhone}</span>
              </div>
              <div className="flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-muted shrink-0 mt-0.5" />
                <span>{order.shippingAddress}</span>
              </div>
              {order.note && (
                <div className="rounded-xl bg-surface px-3 py-2 text-xs text-ink-secondary">
                  <strong>Ghi chú khách:</strong> {order.note}
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-line p-5 space-y-3 text-sm">
            <div className="font-bold text-base text-ink">Thanh toán & Giao nhận</div>
            <div className="flex items-center justify-between">
              <span className="text-ink-secondary">Phương thức:</span>
              <span className="font-semibold text-ink">{order.paymentMethod}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-ink-secondary">Trạng thái thu tiền:</span>
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  order.paymentStatus === 'paid'
                    ? 'bg-success-soft text-[#146C0B]'
                    : 'bg-danger-soft text-danger-dark'
                }`}
              >
                {order.paymentStatus === 'paid' ? 'Đã thanh toán' : 'Chưa thanh toán'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
