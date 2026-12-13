'use client';

/**
 * Danh sách "Đơn hàng của tôi" (Figma 648:8281): tab trạng thái, tìm kiếm, lọc thời gian, thẻ đơn hàng.
 * Danh sách đơn đã được server lọc theo đúng tài khoản đang đăng nhập; ở đây chỉ lọc hiển thị.
 */

import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { OrderView } from '@/actions/user/order-queries';
import { formatDateTimeVN, formatPrice } from './format';
import { OrderInfoPill, OrderStatusBadge } from './order-badges';
import { CancelOrderButton, ReorderButton } from './order-actions';
import { ORDER_STATUS_LABEL, type OrderStatus } from './order-status';

type Tab = 'all' | OrderStatus;

// Độ rộng từng tab ở màn 1440px theo Figma; màn nhỏ hơn thì chia đều.
const TABS: { value: Tab; label: string; width: string }[] = [
  { value: 'all', label: 'Tất cả', width: 'xl:w-[214px]' },
  { value: 'pending', label: ORDER_STATUS_LABEL.pending, width: 'xl:w-[240px]' },
  { value: 'processing', label: ORDER_STATUS_LABEL.processing, width: 'xl:w-[234px]' },
  { value: 'shipping', label: ORDER_STATUS_LABEL.shipping, width: 'xl:w-[215px]' },
  { value: 'delivered', label: ORDER_STATUS_LABEL.delivered, width: 'xl:w-[196px]' },
  { value: 'cancelled', label: ORDER_STATUS_LABEL.cancelled, width: 'xl:w-[191px]' },
];

const RANGES = [
  { value: 'all', label: 'Tất cả thời gian', days: 0 },
  { value: '30', label: '30 ngày qua', days: 30 },
  { value: '90', label: '3 tháng qua', days: 90 },
  { value: '365', label: '12 tháng qua', days: 365 },
] as const;

const PRIMARY_BTN =
  'flex h-[51px] w-full items-center justify-center gap-2 rounded-[25.5px] bg-gradient-to-b from-[#087C29] to-[#09551D] text-lg font-bold text-white hover:from-[#0A8A2E] hover:to-[#0A5F21] disabled:opacity-50 lg:w-[238px]';
const SECONDARY_BTN =
  'flex h-[51px] w-full items-center justify-center gap-2 rounded-[25.5px] border-[1.5px] border-[#669168] bg-[#F4F4DC] text-lg font-bold text-[#104523] hover:bg-[#ECEDCB] lg:w-[238px]';

/** Bỏ dấu tiếng Việt để tìm "nem chua" vẫn ra "Nem chua". */
function simplify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .trim();
}

function OrderCard({ order }: { order: OrderView }) {
  const shown = order.items.slice(0, 3);
  const hidden = order.items.length - shown.length;
  const detailHref = `/account/orders/${order.code}`;

  return (
    <article className="rounded-[20px] border border-[#E1D7C5] bg-[#FCF7EF] px-4 pt-4 pb-4 shadow-[0px_2px_4px_0px_#45361730] md:pr-5 md:pl-6 xl:pt-[15px] xl:pb-5">
      <header className="flex flex-wrap items-center gap-x-[45px] gap-y-3 xl:h-[54px] xl:flex-nowrap xl:gap-0">
        <div className="xl:w-[234px] xl:shrink-0">
          <OrderStatusBadge status={order.status} />
        </div>
        <span aria-hidden className="hidden h-[37px] w-px shrink-0 bg-[#D6CDBD] md:block xl:mr-[39px] xl:ml-[50px]" />
        <OrderInfoPill order={order} />
        <div className="flex items-center gap-[23px] xl:ml-auto">
          <img src="/images/user/orders-cloud.webp" alt="" width={109} height={43} className="hidden h-[43px] w-[109px] xl:block" />
          <div className="text-[#172025]">
            <p className="text-lg leading-[1.21] font-bold">
              Mã đơn hàng:{' '}
              <Link href={detailHref} className="hover:text-primary hover:underline">
                #{order.code}
              </Link>
            </p>
            <p className="mt-0.5 text-base leading-[1.21]">Đặt ngày: {formatDateTimeVN(order.createdAt)}</p>
          </div>
        </div>
      </header>

      {/* Figma: đường kẻ nằm 16px dưới phần đầu thẻ, hàng sản phẩm cách phần đầu 24px */}
      <div className="relative mt-6 flex flex-col gap-4 pt-4 lg:flex-row lg:items-start lg:gap-1 xl:h-[144px] xl:pt-[17px]">
        <span aria-hidden className="absolute -top-2 right-0 left-0 h-px bg-[#E6DCCB]" />
        <div className="min-w-0 flex-1 lg:pt-1 lg:pl-[2px]">
          <ul className={`grid gap-4 sm:grid-cols-2 ${shown.length >= 3 ? 'xl:grid-cols-3' : ''}`}>
            {shown.map((item) => (
              <li key={item.id} className="flex min-w-0 gap-[14px]">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-[100px] w-[130px] shrink-0 rounded-2xl object-cover xl:h-[121px] xl:w-[160px]"
                  />
                ) : (
                  <span className="h-[100px] w-[130px] shrink-0 rounded-2xl bg-surface xl:h-[121px] xl:w-[160px]" />
                )}
                <div className="flex min-w-0 flex-col gap-[2px] text-[#172025]">
                  <p className="line-clamp-2 text-[19px] leading-[22px] font-bold">{item.name}</p>
                  <p className="line-clamp-2 pt-[3px] text-[15px] leading-[18px]">{item.spec}</p>
                  <p className="mt-auto text-xl leading-[1.21] font-bold">x{item.quantity}</p>
                </div>
              </li>
            ))}
          </ul>
          {hidden > 0 && (
            <Link href={detailHref} className="mt-3 inline-block text-[15px] font-semibold text-primary hover:underline">
              + {hidden} sản phẩm khác
            </Link>
          )}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row lg:w-[261px] lg:shrink-0 lg:flex-col lg:border-l lg:border-[#D6CDBD] lg:pt-[7px] lg:pl-[23px]">
          {order.status === 'delivered' || order.status === 'cancelled' ? (
            <ReorderButton items={order.items.map(({ kind, refId, quantity }) => ({ kind, refId, quantity }))} className={PRIMARY_BTN}>
              <img src="/images/user/icon-cart-white.svg" alt="" className="size-6" />
              Mua lại
            </ReorderButton>
          ) : (
            <Link href={detailHref} className={PRIMARY_BTN}>
              <img src="/images/user/icon-doc-white.svg" alt="" className="h-[27px] w-[29px]" />
              Xem chi tiết
            </Link>
          )}
          {order.status === 'pending' && (
            <CancelOrderButton
              code={order.code}
              className="h-[51px] w-full text-lg font-bold text-[#104523] underline underline-offset-2 hover:text-danger-dark lg:w-[238px]"
            >
              Hủy đơn
            </CancelOrderButton>
          )}
          {(order.status === 'processing' || order.status === 'shipping') && (
            <Link href={`/chat?order=${order.code}`} className={SECONDARY_BTN}>
              <img src="/images/user/icon-chat-green.svg" alt="" className="h-[22.4px] w-6" />
              Liên hệ shop
            </Link>
          )}
          {order.status === 'delivered' && (
            <Link href={`/account/reviews?order=${order.code}`} className={SECONDARY_BTN}>
              <img src="/images/user/icon-star-outline.svg" alt="" className="h-[21px] w-[22px]" />
              Đánh giá
            </Link>
          )}
          {order.status === 'cancelled' && (
            <Link href={detailHref} className={SECONDARY_BTN}>
              Xem chi tiết
            </Link>
          )}
        </div>
      </div>

      <footer className="relative mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-[15px] leading-[1.21] text-[#172025] xl:h-[43px] xl:pt-[5px] xl:pl-[5px]">
        <span aria-hidden className="absolute -top-[5px] right-0 left-0 h-px bg-[#E6DCCB]" />
        <span className="flex items-center gap-[7px]">
          <img src="/images/user/icon-box-24.svg" alt="" className="size-6" />
          Tổng số lượng: {order.totalQuantity} sản phẩm
        </span>
        <span aria-hidden className="hidden h-5 w-px bg-[#B7B8AC] md:block" />
        <span className="flex items-center gap-[14px]">
          <img src="/images/user/icon-truck-24.svg" alt="" className="size-6" />
          Vận chuyển: Giao hàng tận nơi
        </span>
        <span aria-hidden className="hidden h-5 w-px bg-[#B7B8AC] md:block" />
        <span className="flex items-center gap-[6px]">
          <img src="/images/user/icon-card-24.svg" alt="" className="h-[18px] w-[22px]" />
          Thanh toán:&nbsp; {order.paymentStatus === 'paid' ? 'Đã thanh toán' : 'Thanh toán khi nhận hàng (COD)'}
        </span>
        <p className="flex items-baseline gap-[13px] whitespace-nowrap xl:ml-auto">
          <span className="text-[19px] font-bold text-[#104523]">Tổng thanh toán:</span>
          <span className="text-[23px] font-bold text-[#C51316]">{formatPrice(order.totalAmount)}</span>
        </p>
      </footer>
    </article>
  );
}

export function MyOrdersView({ orders, initialTab }: { orders: OrderView[]; initialTab: Tab }) {
  const [tab, setTab] = useState<Tab>(initialTab);
  const [query, setQuery] = useState('');
  const [range, setRange] = useState<(typeof RANGES)[number]['value']>('all');

  const visible = useMemo(() => {
    const keyword = simplify(query).replace(/^#/, '');
    const days = RANGES.find((r) => r.value === range)?.days ?? 0;
    const since = days ? Date.now() - days * 86_400_000 : 0;
    return orders.filter(
      (order) =>
        (tab === 'all' || order.status === tab) &&
        (!since || new Date(order.createdAt).getTime() >= since) &&
        (!keyword ||
          simplify(order.code).includes(keyword) ||
          order.items.some((item) => simplify(item.name).includes(keyword)))
    );
  }, [orders, tab, query, range]);

  return (
    <div className="bg-[#FAF3E9]">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-4 px-4 pt-5 pb-16 md:px-8 xl:px-[53px] xl:pb-[30px]">
        <div
          role="group"
          aria-label="Lọc theo trạng thái đơn hàng"
          className="flex gap-[5px] overflow-x-auto rounded-[23px] border border-[#E1D7C5] bg-[#FBF5EB] px-2 py-[7px] shadow-[0px_2px_4px_0px_#45361730] xl:pr-[9px] xl:pl-[8px]"
        >
          {TABS.map((item, index) => {
            const active = tab === item.value;
            const nextActive = TABS[index + 1]?.value === tab;
            return (
              <div key={item.value} className={`relative min-w-[130px] flex-1 xl:min-w-0 xl:flex-initial ${item.width}`}>
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTab(item.value)}
                  className={`h-[51px] w-full rounded-[25.5px] px-2 text-base leading-[1.21] font-bold whitespace-nowrap lg:text-lg xl:px-3 xl:text-xl ${
                    active
                      ? 'bg-gradient-to-b from-[#087C29] to-[#09551D] text-white'
                      : 'text-[#104523] hover:bg-[#F1ECDF]'
                  }`}
                >
                  {item.label}
                </button>
                {/* Vạch ngăn giữa hai tab đang không được chọn (nằm trong khoảng hở 5px). */}
                {index < TABS.length - 1 && !active && !nextActive && (
                  <span aria-hidden className="absolute top-[10.5px] -right-[3px] h-[30px] w-px bg-[#ADB5A8]" />
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-col gap-3 pt-[10px] md:flex-row md:items-center md:gap-[23px] md:pl-[3px]">
          <label className="flex h-[52px] min-w-0 items-center gap-3 rounded-[26px] border-[1.5px] border-[#CBD2C2] bg-[#FDF9F2] pr-6 pl-[21px] focus-within:border-primary-focus md:w-[735px]">
            <img src="/images/user/orders-search.svg" alt="" className="size-6 shrink-0" />
            <span className="sr-only">Tìm đơn hàng</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Tìm theo tên sản phẩm hoặc mã đơn hàng"
              maxLength={80}
              className="min-w-0 flex-1 bg-transparent text-base text-[#172025] outline-none placeholder:text-[#686C71] md:text-lg"
            />
          </label>
          <span aria-hidden className="hidden h-8 w-px bg-[#C7CBBF] md:block" />
          <label className="relative flex h-[52px] items-center rounded-[26px] border-[1.5px] border-[#CBD2C2] bg-[#F8F4E8] focus-within:border-primary-focus md:w-[320px]">
            <img src="/images/user/orders-calendar.svg" alt="" className="pointer-events-none absolute left-[24px] size-[21.7px]" />
            <span className="sr-only">Lọc theo thời gian đặt hàng</span>
            <select
              value={range}
              onChange={(event) => setRange(event.target.value as (typeof RANGES)[number]['value'])}
              className="h-full w-full appearance-none bg-transparent pr-12 pl-[60px] text-base text-[#172025] outline-none md:text-lg"
            >
              {RANGES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
            <img src="/images/user/orders-chevron.svg" alt="" className="pointer-events-none absolute right-[21px] size-6" />
          </label>
        </div>

        <div className="flex flex-col gap-4 pt-4">
          {visible.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
          {visible.length === 0 && (
            <div className="flex flex-col items-center gap-3 rounded-[20px] border border-[#E1D7C5] bg-[#FCF7EF] px-6 py-14 text-center">
              <img src="/images/user/icon-box-24.svg" alt="" className="size-12" />
              {orders.length === 0 ? (
                <>
                  <p className="text-xl font-bold text-[#104523]">Bạn chưa có đơn hàng nào</p>
                  <p className="text-base text-[#172025]">Các đơn bạn đặt khi đã đăng nhập sẽ hiện ở đây.</p>
                  <Link
                    href="/products"
                    className="mt-2 flex h-12 items-center rounded-full bg-primary px-8 font-semibold text-white hover:bg-primary-hover"
                  >
                    Mua sắm ngay
                  </Link>
                </>
              ) : (
                <>
                  <p className="text-xl font-bold text-[#104523]">Không có đơn hàng phù hợp</p>
                  <p className="text-base text-[#172025]">Thử chọn trạng thái hoặc khoảng thời gian khác.</p>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
