/**
 * Đơn hàng của tôi — Figma 648:8280.
 * - Thành viên: chỉ thấy đơn có orders.user_id = tài khoản đang đăng nhập.
 * - Khách vãng lai: tra cứu bằng mã đơn + số điện thoại nhận hàng.
 */
import type { Metadata } from 'next';
import { getOrdersForUser } from '@/actions/user/order-queries';
import { getCurrentCustomer } from '@/actions/user/session';
import { AccountHero } from '@/components/user/account-hero';
import { GuestOrderLookup } from '@/components/user/guest-order-lookup';
import { MyOrdersView } from '@/components/user/my-orders-view';
import type { OrderStatus } from '@/components/user/order-status';

export const metadata: Metadata = { title: 'Đơn hàng của tôi — Nem Chua 36' };

const STATUSES: OrderStatus[] = ['pending', 'processing', 'shipping', 'delivered', 'cancelled'];

export default async function UserOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const [{ status }, customer] = await Promise.all([searchParams, getCurrentCustomer()]);
  const initialTab = STATUSES.find((s) => s === status) ?? 'all';

  return (
    <>
      <AccountHero
        variant="orders"
        title="Đơn hàng của tôi"
        subtitle={
          <>
            Quản lý, theo dõi trạng thái và xem chi tiết
            <br className="hidden md:block" /> các đơn hàng của bạn tại Nem Chua 36.
          </>
        }
      />
      {customer ? (
        <MyOrdersView orders={await getOrdersForUser(customer.id)} initialTab={initialTab} />
      ) : (
        <div className="bg-[#FAF3E9] px-4 py-12 md:px-8">
          <GuestOrderLookup nextPath="/account/orders" />
        </div>
      )}
    </>
  );
}
