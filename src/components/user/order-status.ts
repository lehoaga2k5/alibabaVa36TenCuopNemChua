/**
 * Tên trạng thái đơn hàng và lý do hủy — dùng chung cho server và trình duyệt
 * (file này không đụng tới database).
 * Các giá trị trạng thái khớp cột orders.order_status mà ADMIN đang dùng.
 */

export type OrderStatus = 'pending' | 'processing' | 'shipping' | 'delivered' | 'cancelled';

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Chờ xác nhận',
  processing: 'Đang chuẩn bị',
  shipping: 'Đang giao',
  delivered: 'Đã giao',
  cancelled: 'Đã hủy',
};

export const CANCEL_REASONS = [
  'Tôi muốn thay đổi địa chỉ hoặc số điện thoại nhận hàng',
  'Tôi muốn thay đổi sản phẩm hoặc số lượng',
  'Tôi đặt nhầm / không còn nhu cầu',
  'Lý do khác',
] as const;

/** Thời điểm gần nhất đơn chuyển sang trạng thái này (theo lịch sử trạng thái), nếu có. */
export function statusTime(logs: { status: string; createdAt: string }[], status: OrderStatus): string | null {
  const matched = logs.filter((log) => log.status === status);
  return matched.length ? matched[matched.length - 1].createdAt : null;
}
