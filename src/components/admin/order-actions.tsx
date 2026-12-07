'use client';

import { useActionState } from 'react';
import {
  cancelOrderAction,
  confirmOrderAction,
  deliverOrderAction,
  markOrderPaidAction,
  shipOrderAction,
  type OrderActionResult,
} from '@/actions/admin/orders';
import type { OrderStatus } from '@/lib/constants';
import { AlertTriangle, CheckCircle2, CreditCard, Truck, XCircle } from 'lucide-react';

interface OrderActionsProps {
  orderId: number;
  orderStatus: OrderStatus;
  paymentStatus: 'unpaid' | 'paid';
}

export function OrderActions({
  orderId,
  orderStatus,
  paymentStatus,
}: OrderActionsProps) {
  const [confirmState, confirmSubmit, confirmPending] = useActionState<
    OrderActionResult | null,
    FormData
  >(confirmOrderAction, null);

  const [shipState, shipSubmit, shipPending] = useActionState<
    OrderActionResult | null,
    FormData
  >(shipOrderAction, null);

  const [deliverState, deliverSubmit, deliverPending] = useActionState<
    OrderActionResult | null,
    FormData
  >(deliverOrderAction, null);

  const [paidState, paidSubmit, paidPending] = useActionState<
    OrderActionResult | null,
    FormData
  >(markOrderPaidAction, null);

  const [cancelState, cancelSubmit, cancelPending] = useActionState<
    OrderActionResult | null,
    FormData
  >(cancelOrderAction, null);

  const anyPending =
    confirmPending || shipPending || deliverPending || paidPending || cancelPending;

  const latestFeedback =
    [confirmState, shipState, deliverState, paidState, cancelState]
      .filter((s): s is OrderActionResult => s !== null)
      .at(-1) ?? null;

  return (
    <div className="bg-white rounded-2xl border border-line p-5 space-y-4">
      <div className="font-bold text-base text-ink">Thao tác xử lý đơn hàng</div>

      {orderStatus === 'pending' && (
        <div className="space-y-3">
          <form action={confirmSubmit} className="space-y-2.5">
            <input type="hidden" name="orderId" value={orderId} />
            <input
              type="text"
              name="note"
              placeholder="Ghi chú xác nhận (tùy chọn)..."
              className="w-full rounded-xl border border-line px-3.5 py-2 text-sm focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={anyPending}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{confirmPending ? 'Đang xác nhận…' : 'Xác nhận đơn hàng'}</span>
            </button>
          </form>

          <form action={cancelSubmit}>
            <input type="hidden" name="orderId" value={orderId} />
            <input type="hidden" name="note" value="Admin hủy đơn từ trạng thái Chờ xác nhận" />
            <button
              type="submit"
              disabled={anyPending}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-danger/40 bg-danger-soft/40 px-4 py-2 text-sm font-semibold text-danger-dark hover:bg-danger-soft disabled:opacity-50"
            >
              <XCircle className="w-4 h-4" />
              <span>{cancelPending ? 'Đang hủy…' : 'Hủy đơn hàng'}</span>
            </button>
          </form>
        </div>
      )}

      {orderStatus === 'processing' && (
        <div className="space-y-3">
          <form action={shipSubmit} className="space-y-2.5">
            <input type="hidden" name="orderId" value={orderId} />
            <input
              type="text"
              name="note"
              placeholder="Ghi chú bàn giao vận chuyển (tùy chọn)..."
              className="w-full rounded-xl border border-line px-3.5 py-2 text-sm focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={anyPending}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
            >
              <Truck className="w-4 h-4" />
              <span>
                {shipPending ? 'Đang xuất kho FEFO…' : 'Giao đơn & Xuất kho (FEFO)'}
              </span>
            </button>
          </form>

          <form action={cancelSubmit}>
            <input type="hidden" name="orderId" value={orderId} />
            <input type="hidden" name="note" value="Admin hủy đơn trước khi xuất kho giao" />
            <button
              type="submit"
              disabled={anyPending}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-danger/40 bg-danger-soft/40 px-4 py-2 text-sm font-semibold text-danger-dark hover:bg-danger-soft disabled:opacity-50"
            >
              <XCircle className="w-4 h-4" />
              <span>{cancelPending ? 'Đang hủy…' : 'Hủy đơn hàng'}</span>
            </button>
          </form>
        </div>
      )}

      {orderStatus === 'shipping' && (
        <div className="space-y-3">
          <form action={deliverSubmit} className="space-y-2.5">
            <input type="hidden" name="orderId" value={orderId} />
            <input
              type="text"
              name="note"
              placeholder="Ghi chú hoàn tất giao hàng (tùy chọn)..."
              className="w-full rounded-xl border border-line px-3.5 py-2 text-sm focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={anyPending}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-success px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {deliverPending
                  ? 'Đang hoàn tất…'
                  : 'Xác nhận Đã giao & Đã thu COD'}
              </span>
            </button>
          </form>

          {paymentStatus === 'unpaid' && (
            <form action={paidSubmit}>
              <input type="hidden" name="orderId" value={orderId} />
              <button
                type="submit"
                disabled={anyPending}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-line px-4 py-2 text-sm font-semibold text-ink hover:bg-surface disabled:opacity-50"
              >
                <CreditCard className="w-4 h-4" />
                <span>{paidPending ? 'Đang ghi nhận…' : 'Chỉ xác nhận Đã thu COD'}</span>
              </button>
            </form>
          )}
        </div>
      )}

      {orderStatus === 'delivered' && (
        <div className="space-y-2.5">
          <div className="rounded-xl bg-success-soft/60 border border-success/30 px-4 py-3 text-sm text-[#146C0B] font-medium">
            Đơn hàng đã giao thành công.
          </div>
          {paymentStatus === 'unpaid' && (
            <form action={paidSubmit}>
              <input type="hidden" name="orderId" value={orderId} />
              <button
                type="submit"
                disabled={anyPending}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
              >
                <CreditCard className="w-4 h-4" />
                <span>{paidPending ? 'Đang ghi nhận…' : 'Xác nhận Đã thu tiền COD'}</span>
              </button>
            </form>
          )}
        </div>
      )}

      {orderStatus === 'cancelled' && (
        <div className="rounded-xl bg-danger-soft/60 border border-danger/30 px-4 py-3 text-sm text-danger-dark font-medium">
          Đơn hàng đã bị hủy. Không thể thao tác thêm.
        </div>
      )}

      {latestFeedback && (
        <div
          role="status"
          className={`rounded-xl px-4 py-3 text-sm border space-y-1 ${
            latestFeedback.ok
              ? 'bg-success-soft/60 border-success/30 text-[#146C0B]'
              : 'bg-danger-soft/60 border-danger/30 text-danger-dark'
          }`}
        >
          <div className="font-semibold">{latestFeedback.message}</div>
          {latestFeedback.warning && (
            <div className="flex items-start gap-1.5 text-xs text-[#7A6200] bg-warning-soft/80 rounded-lg p-2 mt-1">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{latestFeedback.warning}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
