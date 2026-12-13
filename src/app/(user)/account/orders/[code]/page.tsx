/**
 * Chi tiết / theo dõi đơn hàng — Figma 649:8760.
 * Chỉ chủ đơn mới xem được: thành viên phải đăng nhập đúng tài khoản,
 * khách vãng lai phải tra cứu đúng mã đơn + số điện thoại (xem order-access.ts).
 */
import type { Metadata } from 'next';
import Link from 'next/link';
import { canAccessOrder } from '@/actions/user/order-access';
import { findOrderByCode, normalizeOrderCode } from '@/actions/user/order-queries';
import { getCurrentCustomer } from '@/actions/user/session';
import { AccountHero } from '@/components/user/account-hero';
import { GuestOrderLookup } from '@/components/user/guest-order-lookup';
import { OrderTrackingView } from '@/components/user/order-tracking-view';

export const metadata: Metadata = { title: 'Chi tiết đơn hàng — Nem Chua 36' };

export default async function UserOrderTrackingPage({ params }: { params: Promise<{ code: string }> }) {
  const code = normalizeOrderCode((await params).code);
  const [order, customer] = await Promise.all([findOrderByCode(code), getCurrentCustomer()]);
  const allowed = order !== null && (await canAccessOrder(order, customer?.id ?? null));

  return (
    <>
      <AccountHero
        title="Chi tiết đơn hàng"
        subtitle={
          <>
            Bạn có thể theo dõi trạng thái đơn hàng và xem chi tiết
            <br className="hidden md:block" /> thông tin giao hàng của mình tại đây.
          </>
        }
      />
      {order && allowed ? (
        <OrderTrackingView order={order} />
      ) : customer ? (
        // Cùng một thông báo cho "không có đơn" và "đơn của người khác" để không lộ thông tin.
        <div className="bg-[#FAF3E9] px-4 py-12 md:px-8">
          <section className="mx-auto flex max-w-[560px] flex-col items-center gap-3 rounded-[20px] border border-[#E1D7C5] bg-[#FCF7EF] px-6 py-10 text-center shadow-[0px_2px_4px_0px_#45361730]">
            <h2 className="text-2xl font-bold text-[#104523]">Không tìm thấy đơn hàng #{code}</h2>
            <p className="text-base text-[#172025]">Đơn hàng không tồn tại hoặc không thuộc tài khoản của bạn.</p>
            <Link
              href="/account/orders"
              className="mt-2 flex h-12 items-center rounded-full bg-primary px-8 font-semibold text-white hover:bg-primary-hover"
            >
              Xem đơn hàng của tôi
            </Link>
          </section>
        </div>
      ) : (
        <div className="bg-[#FAF3E9] px-4 py-12 md:px-8">
          <GuestOrderLookup initialCode={code} nextPath={`/account/orders/${code}`} />
        </div>
      )}
    </>
  );
}
