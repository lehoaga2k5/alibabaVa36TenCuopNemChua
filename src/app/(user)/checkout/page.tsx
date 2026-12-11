/**
 * Trang Thanh toán — dùng cho cả khách vãng lai (Guest) và thành viên (Member).
 * Figma: 522:4423 (đã có địa chỉ), 376:1435 (chưa có địa chỉ), 522:3994 (sửa địa chỉ), 575:3942 (popup thành công).
 */
import type { Metadata } from 'next';
import { getCurrentCustomer } from '@/actions/user/session';
import { CheckoutView } from '@/components/user/checkout-view';

export const metadata: Metadata = { title: 'Thanh toán — Nem Chua 36' };

export default async function UserCheckoutPage() {
  const customer = await getCurrentCustomer();
  // Thành viên: điền sẵn từ hồ sơ. Khách vãng lai: để trống, nhập ở form "Thêm địa chỉ".
  const initialReceiver = {
    name: customer?.fullName ?? '',
    phone: customer?.phone ?? '',
    address: customer?.address?.trim() ?? '',
  };
  return <CheckoutView initialReceiver={initialReceiver} />;
}
