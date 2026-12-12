/**
 * Nhãn trạng thái và dòng thông tin ngày của một đơn hàng (Figma 648:8280, 649:8760).
 * Không dùng hook nên dùng được ở cả component server lẫn client.
 * Figma chỉ vẽ nhãn cho "Chờ xác nhận", "Đang giao", "Đã giao"; hai trạng thái còn lại
 * dùng cùng kiểu dáng với biểu tượng gần nghĩa nhất.
 */

import type { ReactNode } from 'react';
import { XCircle } from 'lucide-react';
import { formatDateVN } from './format';
import { ORDER_STATUS_LABEL, statusTime, type OrderStatus } from './order-status';

const ORANGE = 'bg-gradient-to-b from-[#FFE9C7] to-[#FFDDAA] text-[#944704]';

const BADGE: Record<OrderStatus, { className: string; icon: ReactNode }> = {
  pending: {
    className: ORANGE,
    icon: <img src="/images/user/badge-pending.svg" alt="" className="h-10 w-[45px]" />,
  },
  processing: {
    className: ORANGE,
    icon: <img src="/images/user/icon-box-orange.svg" alt="" className="size-9" />,
  },
  shipping: {
    className: ORANGE,
    icon: <img src="/images/user/badge-truck.svg" alt="" className="size-8" />,
  },
  delivered: {
    className: 'bg-gradient-to-b from-[#E4EDC9] to-[#DBE6B8] text-[#104523]',
    icon: <img src="/images/user/badge-delivered.svg" alt="" className="h-10 w-[45px]" />,
  },
  cancelled: {
    className: 'bg-gradient-to-b from-[#EFEDE8] to-[#E4E1DA] text-[#5E5E5E]',
    icon: <XCircle aria-hidden className="size-8 text-[#8C8C8C]" strokeWidth={1.8} />,
  },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const badge = BADGE[status];
  return (
    <span
      className={`inline-flex h-[52px] shrink-0 items-center gap-3 rounded-[26px] pr-6 pl-4 text-[22px] leading-[1.21] font-bold whitespace-nowrap md:text-[26px] ${badge.className}`}
    >
      {badge.icon}
      {ORDER_STATUS_LABEL[status]}
    </span>
  );
}

/** Dòng thông tin bên cạnh nhãn: ngày nhận, ngày giao... lấy từ lịch sử trạng thái. */
export function orderInfoText(order: {
  status: OrderStatus;
  logs: { status: string; createdAt: string }[];
}): { icon: 'store' | 'calendar'; text: string } {
  const at = statusTime(order.logs, order.status);
  switch (order.status) {
    case 'pending':
      return { icon: 'store', text: 'Shop đang xác nhận đơn hàng' };
    case 'processing':
      return { icon: 'store', text: 'Shop đang chuẩn bị đơn hàng' };
    case 'shipping':
      return { icon: 'calendar', text: at ? `Bắt đầu giao: ${formatDateVN(at)}` : 'Đơn hàng đang được giao' };
    case 'delivered':
      return { icon: 'calendar', text: at ? `Đã nhận hàng: ${formatDateVN(at)}` : 'Đã giao thành công' };
    case 'cancelled':
      return { icon: 'calendar', text: at ? `Đã hủy ngày: ${formatDateVN(at)}` : 'Đơn hàng đã hủy' };
  }
}

export function OrderInfoPill({ order }: { order: Parameters<typeof orderInfoText>[0] }) {
  const info = orderInfoText(order);
  return (
    <span className="inline-flex h-[52px] min-w-0 items-center gap-[19px] rounded-[26px] bg-[#F1F2D9] pr-6 pl-[22px] text-lg leading-[1.21] font-bold text-[#104523] md:text-[23px]">
      {info.icon === 'store' ? (
        <img src="/images/user/pill-store.svg" alt="" className="size-[35px] shrink-0" />
      ) : (
        <img src="/images/user/pill-calendar.svg" alt="" className="size-8 shrink-0 p-[2px]" />
      )}
      <span className="truncate">{info.text}</span>
    </span>
  );
}
