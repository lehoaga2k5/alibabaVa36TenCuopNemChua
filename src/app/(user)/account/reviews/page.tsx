/**
 * Đánh giá sản phẩm đã mua — Figma 657:7377 (popup thành công 657:8828).
 * Đường dẫn: /account/reviews?order=NC000125
 * Chỉ chủ đơn (đã đăng nhập) và chỉ khi đơn ở trạng thái "Đã giao".
 */
import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { findOrderByCode, normalizeOrderCode } from '@/actions/user/order-queries';
import { getReviewTargets } from '@/actions/user/review-queries';
import { getCurrentCustomer } from '@/actions/user/session';
import { AccountHero } from '@/components/user/account-hero';
import { OrderReviewView } from '@/components/user/order-review-view';
import { statusTime } from '@/components/user/order-status';
import { loginHref } from '@/components/user/safe-next';

export const metadata: Metadata = { title: 'Đánh giá sản phẩm — Nem Chua 36' };

function Notice({ title, text, href, action }: { title: string; text: string; href: string; action: string }) {
  return (
    <div className="bg-[#FAF3E9] px-4 py-12 md:px-8">
      <section className="mx-auto flex max-w-[560px] flex-col items-center gap-3 rounded-[20px] border border-[#E1D7C5] bg-[#FCF7EF] px-6 py-10 text-center shadow-[0px_2px_4px_0px_#45361730]">
        <h2 className="text-2xl font-bold text-[#104523]">{title}</h2>
        <p className="text-base text-[#172025]">{text}</p>
        <Link
          href={href}
          className="mt-2 flex h-12 items-center rounded-full bg-primary px-8 font-semibold text-white hover:bg-primary-hover"
        >
          {action}
        </Link>
      </section>
    </div>
  );
}

export default async function UserReviewsPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const code = normalizeOrderCode((await searchParams).order ?? '');
  // Không có mã đơn: đưa về danh sách đơn đã giao để chọn đơn cần đánh giá.
  if (!code) redirect('/account/orders?status=delivered');

  const customer = await getCurrentCustomer();
  if (!customer) redirect(loginHref(`/account/reviews?order=${code}`));

  const order = await findOrderByCode(code);
  let content;
  if (!order || order.userId !== customer.id) {
    content = (
      <Notice
        title={`Không tìm thấy đơn hàng #${code}`}
        text="Đơn hàng không tồn tại hoặc không thuộc tài khoản của bạn."
        href="/account/orders"
        action="Xem đơn hàng của tôi"
      />
    );
  } else if (order.status !== 'delivered') {
    content = (
      <Notice
        title="Chưa thể đánh giá đơn hàng này"
        text="Bạn chỉ có thể đánh giá sản phẩm khi đơn hàng đã được giao thành công."
        href={`/account/orders/${order.code}`}
        action="Xem chi tiết đơn hàng"
      />
    );
  } else {
    content = (
      <OrderReviewView
        orderCode={order.code}
        createdAt={order.createdAt}
        deliveredAt={statusTime(order.logs, 'delivered')}
        reviewerName={customer.fullName}
        targets={await getReviewTargets(order, customer.id)}
      />
    );
  }

  return (
    <>
      <AccountHero title="Đánh giá sản phẩm" />
      {content}
    </>
  );
}
