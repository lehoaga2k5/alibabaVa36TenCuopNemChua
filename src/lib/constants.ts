export type OrderStatus = 'pending' | 'processing' | 'shipping' | 'delivered' | 'cancelled';

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string }
> = {
  pending: {
    label: 'Chờ xác nhận',
    badgeClass: 'bg-warning-soft text-[#7A6200] border border-warning/40',
  },
  processing: {
    label: 'Đang xử lý',
    badgeClass: 'bg-info-soft text-[#1E40AF] border border-info/40',
  },
  shipping: {
    label: 'Đang giao',
    badgeClass: 'bg-[#E0F2FE] text-[#0369A1] border border-[#7DD3FC]',
  },
  delivered: {
    label: 'Đã giao',
    badgeClass: 'bg-success-soft text-[#146C0B] border border-success/40',
  },
  cancelled: {
    label: 'Đã hủy',
    badgeClass: 'bg-danger-soft text-danger-dark border border-danger/40',
  },
};

export const CUSTOMER_TIER_META: Record<
  'new' | 'loyal' | 'vip',
  { label: string; badgeClass: string }
> = {
  new: { label: 'Khách mới', badgeClass: 'bg-surface text-ink-secondary' },
  loyal: { label: 'Khách thân thiết', badgeClass: 'bg-primary-soft/60 text-primary' },
  vip: { label: 'Khách VIP', badgeClass: 'bg-warning-soft text-[#854D0E]' },
};
