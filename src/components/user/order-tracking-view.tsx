/**
 * Chi tiết / theo dõi đơn hàng — Figma 649:8799.
 * Mọi mốc thời gian lấy từ bảng order_status_logs (ADMIN ghi khi đổi trạng thái).
 * Database không có "ngày dự kiến nhận hàng" nên ô đó hiển thị mốc thật gần nhất của đơn.
 */

import Link from 'next/link';
import type { ReactNode } from 'react';
import { CheckCircle2, Clock3, Package, PackageCheck, Truck, X, XCircle } from 'lucide-react';
import type { OrderView } from '@/actions/user/order-queries';
import { formatPhone } from './contact-rules';
import { formatDateTimeVN, formatDateVN, formatTimeDateVN } from './format';
import { CancelOrderButton, ReorderButton } from './order-actions';
import { ORDER_STATUS_LABEL, statusTime, type OrderStatus } from './order-status';

const CARD = 'rounded-2xl border border-[#E8DCCA] shadow-[0px_2px_10px_0px_#7354260F]';

/** "60.000" chữ lớn + "đ" chữ nhỏ như Figma. */
function Money({ amount, size, unit }: { amount: number; size: string; unit: string }) {
  return (
    <span className="whitespace-nowrap">
      <span className={size}>{new Intl.NumberFormat('vi-VN').format(Math.round(amount))}</span>
      <span className={unit}>đ</span>
    </span>
  );
}

/* ---------- Thẻ trạng thái + thanh tiến trình ---------- */

type StepState = 'done' | 'current' | 'todo';
interface Step {
  label: string;
  time: string | null;
  state: StepState;
  icon: ReactNode;
  danger?: boolean;
}

const ICON_TODO = 'size-7 text-[#8C8C8C]';
const ICON_CURRENT = 'size-7 text-white';

function buildSteps(order: OrderView): Step[] {
  const at = (status: OrderStatus) => statusTime(order.logs, status);
  const placedAt = at('pending') ?? order.createdAt;
  const confirmedAt = at('processing');

  if (order.status === 'cancelled') {
    const steps: Step[] = [{ label: 'Đã đặt hàng', time: placedAt, state: 'done', icon: null }];
    if (confirmedAt) steps.push({ label: 'Đã xác nhận', time: confirmedAt, state: 'done', icon: null });
    steps.push({
      label: 'Đã hủy',
      time: at('cancelled'),
      state: 'current',
      danger: true,
      icon: <X aria-hidden className={ICON_CURRENT} strokeWidth={2.4} />,
    });
    return steps;
  }

  const rank = { pending: 0, processing: 1, shipping: 2, delivered: 3 }[order.status];
  const state = (stepRank: number): StepState => (stepRank < rank ? 'done' : stepRank === rank ? 'current' : 'todo');
  return [
    { label: 'Đã đặt hàng', time: placedAt, state: 'done', icon: null },
    rank === 0
      ? {
          label: 'Chờ xác nhận',
          time: null,
          state: 'current',
          icon: <Clock3 aria-hidden className={ICON_CURRENT} strokeWidth={2} />,
        }
      : { label: 'Đã xác nhận', time: confirmedAt, state: 'done', icon: null },
    {
      label: 'Đang chuẩn bị',
      time: rank >= 1 ? confirmedAt : null,
      state: state(1),
      icon: <Package aria-hidden className={state(1) === 'current' ? ICON_CURRENT : ICON_TODO} strokeWidth={1.8} />,
    },
    {
      label: 'Đang giao',
      time: rank >= 2 ? at('shipping') : null,
      state: state(2),
      icon:
        state(2) === 'current' ? (
          <img src="/images/user/track-truck-28.svg" alt="" className="size-7" />
        ) : (
          <Truck aria-hidden className={ICON_TODO} strokeWidth={1.8} />
        ),
    },
    {
      label: 'Đã giao',
      time: rank >= 3 ? at('delivered') : null,
      state: state(3),
      icon:
        state(3) === 'current' ? (
          <PackageCheck aria-hidden className={ICON_CURRENT} strokeWidth={1.8} />
        ) : (
          <img src="/images/user/track-package.svg" alt="" className="size-7" />
        ),
    },
  ];
}

function Stepper({ order }: { order: OrderView }) {
  const steps = buildSteps(order);
  return (
    <div className="overflow-x-auto">
      <ol className="flex min-w-[600px] pt-6 pb-[14px] xl:pr-[17px] xl:pl-[50px]">
        {steps.map((step, index) => (
          <li key={step.label} className="relative flex min-w-0 flex-1 flex-col items-center">
            {index > 0 &&
              (step.state === 'todo' ? (
                <span
                  aria-hidden
                  className="absolute top-[26.75px] left-[-50%] h-[2.5px] w-full bg-[radial-gradient(circle,#BDB8B0_1.2px,transparent_1.5px)] bg-[length:6px_2.5px] bg-repeat-x"
                />
              ) : (
                <span aria-hidden className="absolute top-[26px] left-[-50%] h-1 w-full rounded-[2px] bg-[#0B6115]" />
              ))}
            <span
              className={`relative z-10 ${step.state === 'done' ? 'pt-[7px]' : step.state === 'todo' ? 'pt-px' : ''}`}
            >
              {step.state === 'done' && (
                <span className="grid size-[42px] place-items-center rounded-full bg-[#156B24]">
                  <img src="/images/user/track-check.svg" alt="" className="size-6" />
                </span>
              )}
              {step.state === 'current' && (
                <span
                  className={`grid size-14 place-items-center rounded-full border-[3px] border-white ${
                    step.danger
                      ? 'bg-danger-dark shadow-[0px_0px_0px_2px_#A50302]'
                      : 'bg-[#0E5A1E] shadow-[0px_0px_0px_2px_#1F6B2E]'
                  }`}
                >
                  {step.icon}
                </span>
              )}
              {step.state === 'todo' && (
                <span className="grid size-[54px] place-items-center rounded-full border-2 border-[#D8D3CB] bg-[#F5F1EA]">
                  {step.icon}
                </span>
              )}
            </span>
            <span
              className={`mt-[6px] text-center text-[17px] leading-[1.21] font-medium ${
                step.state === 'todo' ? 'text-[#6E6E6E]' : step.danger ? 'text-danger-dark' : 'text-[#1E1E1E]'
              }`}
            >
              {step.label}
              <span className="sr-only">
                {step.state === 'done' ? ' (đã hoàn thành)' : step.state === 'current' ? ' (hiện tại)' : ' (chưa tới)'}
              </span>
            </span>
            {step.time && (
              <span className="mt-[6px] text-sm leading-[1.21] text-[#555]">{formatTimeDateVN(step.time)}</span>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

const BIG_BADGE: Record<OrderStatus, { className: string; icon: ReactNode }> = {
  pending: {
    className: 'bg-[#FEE1BA] text-[#963A00]',
    icon: <Clock3 aria-hidden className="size-[42px] text-[#B4510F]" strokeWidth={1.6} />,
  },
  processing: {
    className: 'bg-[#FEE1BA] text-[#963A00]',
    icon: <Package aria-hidden className="size-[42px] text-[#B4510F]" strokeWidth={1.6} />,
  },
  shipping: {
    className: 'bg-[#FEE1BA] text-[#963A00]',
    icon: <img src="/images/user/track-truck-42.svg" alt="" className="size-[42px]" />,
  },
  delivered: {
    className: 'bg-[#E4EDC9] text-[#104523]',
    icon: <CheckCircle2 aria-hidden className="size-[42px] text-[#1E6B2C]" strokeWidth={1.6} />,
  },
  cancelled: {
    className: 'bg-[#EFEDE8] text-[#5E5E5E]',
    icon: <XCircle aria-hidden className="size-[42px] text-[#8C8C8C]" strokeWidth={1.6} />,
  },
};

/** Ô ngày bên cạnh: dùng mốc thật trong lịch sử thay cho "Dự kiến nhận hàng" (không có trong database). */
function datePill(order: OrderView): { label: string; date: string } {
  const at = statusTime(order.logs, order.status);
  if (at && order.status === 'shipping') return { label: 'Bắt đầu giao hàng:', date: at };
  if (at && order.status === 'delivered') return { label: 'Đã nhận hàng:', date: at };
  if (at && order.status === 'cancelled') return { label: 'Đã hủy ngày:', date: at };
  const last = order.logs.length ? order.logs[order.logs.length - 1].createdAt : order.createdAt;
  return { label: 'Cập nhật gần nhất:', date: last };
}

function StatusCard({ order }: { order: OrderView }) {
  const badge = BIG_BADGE[order.status];
  const pill = datePill(order);
  return (
    <section
      aria-label="Trạng thái đơn hàng"
      className="rounded-2xl border border-[#E6DCCB] bg-[#FDF9F3] px-4 pt-[14px] pb-4 shadow-[0px_2px_10px_0px_#7354260F] xl:px-[7px]"
    >
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4 xl:h-[85px] xl:flex-nowrap xl:gap-16 xl:pl-[39px]">
        <div className="flex items-center gap-[21px] xl:w-[354px]">
          <span className="grid size-[66px] shrink-0 place-items-center rounded-full bg-[#E7EDDB]">
            <img src="/images/user/track-truck-36.svg" alt="" className="size-9" />
          </span>
          <div className="flex flex-col gap-1">
            <h2 className="text-[21.75px] leading-[1.21] font-medium text-[#2B2B2B]">Đơn hàng #{order.code}</h2>
            <p className="text-[16.75px] leading-[1.21] text-[#3D3D3D]">Đặt lúc: {formatDateTimeVN(order.createdAt)}</p>
          </div>
        </div>
        <span aria-hidden className="hidden h-11 w-px bg-[#DCD5C9] xl:block" />
        <div className="flex h-[85px] items-center gap-[30px] rounded-[42.5px] bg-[#F1F4E0] pr-8 pl-[27px] xl:w-[350px]">
          <img src="/images/user/track-calendar-42.svg" alt="" className="size-[42px]" />
          <p className="flex flex-col font-medium whitespace-nowrap">
            <span className="text-[19.75px] leading-[1.21] text-[#1E1E1E]">{pill.label}</span>
            <span className="text-xl leading-[1.21] text-[#0D2B12]">{formatDateVN(pill.date)}</span>
          </p>
        </div>
        <span aria-hidden className="hidden h-11 w-px bg-[#DCD5C9] xl:block" />
        <p
          className={`flex h-[63px] min-w-[251px] items-center gap-[19px] rounded-[31.5px] pr-6 pl-[26px] text-[28.25px] leading-[1.21] font-medium whitespace-nowrap ${badge.className}`}
        >
          {badge.icon}
          {ORDER_STATUS_LABEL[order.status]}
        </p>
      </div>
      <Stepper order={order} />
    </section>
  );
}

/* ---------- Cột trái: sản phẩm + lịch sử ---------- */

function ProductsCard({ order }: { order: OrderView }) {
  return (
    <section className={`${CARD} overflow-hidden bg-[#FDF6EB]`}>
      <h2 className="flex h-[58px] items-center gap-[15px] pl-6 text-[23.75px] font-medium text-[#0F4A1D]">
        <img src="/images/user/track-basket.svg" alt="" className="size-[34px]" />
        Sản phẩm trong đơn
      </h2>
      <div className="rounded-t-[14px] bg-[#FEFAF6] px-3 pt-[3px] pb-[13px] sm:pr-4 sm:pl-[17px]">
        <ul className="sm:pr-[10px] sm:pl-2">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-center gap-3 border-b border-[#ECE6DF] py-2 sm:gap-[19px]">
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="h-[67px] w-[90px] shrink-0 rounded-lg object-cover sm:w-[127px]"
                />
              ) : (
                <span className="h-[67px] w-[90px] shrink-0 rounded-lg bg-surface sm:w-[127px]" />
              )}
              <div className="flex min-w-0 flex-1 flex-col gap-[5px]">
                {item.href ? (
                  <Link href={item.href} className="text-[17px] leading-[1.21] font-semibold text-[#141414] hover:text-primary">
                    {item.name}
                  </Link>
                ) : (
                  <p className="text-[17px] leading-[1.21] font-semibold text-[#141414]">{item.name}</p>
                )}
                <p className="text-sm leading-5 text-[#555]">{item.spec}</p>
              </div>
              <p className="w-10 shrink-0 text-[17px] text-[#222] sm:w-[60px]">x{item.quantity}</p>
              <p className="w-[100px] shrink-0 text-right font-semibold text-[#C1272D] sm:w-[114px]">
                <Money amount={item.lineTotal} size="text-lg" unit="text-xs" />
              </p>
            </li>
          ))}
        </ul>
        <dl className="flex flex-col gap-2 pt-[13px] pr-[10px] pb-[10px] pl-[17px] text-[#2A2A2A]">
          <div className="flex items-center justify-between">
            <dt>Tạm tính</dt>
            <dd>
              <Money amount={order.subtotal} size="text-base" unit="text-[11px]" />
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt>Phí vận chuyển</dt>
            <dd>
              {order.shippingFee === 0 ? 'Miễn phí' : <Money amount={order.shippingFee} size="text-base" unit="text-[11px]" />}
            </dd>
          </div>
          {order.discountAmount > 0 && (
            <div className="flex items-center justify-between">
              <dt>Giảm giá{order.voucherCode ? ` (${order.voucherCode})` : ''}</dt>
              <dd>
                -<Money amount={order.discountAmount} size="text-base" unit="text-[11px]" />
              </dd>
            </div>
          )}
        </dl>
        <div className="relative flex h-[45px] items-center justify-between overflow-hidden rounded-[14px] bg-[#EAEDCE] pr-[13px] pl-[17px]">
          <img
            src="/images/user/orders-cloud.webp"
            alt=""
            className="pointer-events-none absolute top-[7px] left-[281px] hidden h-8 w-[85px] object-contain sm:block"
          />
          <p className="relative text-[20.5px] font-medium text-[#133E1A]">Tổng thanh toán</p>
          <p className="relative font-semibold text-[#0D2B12]">
            <Money amount={order.totalAmount} size="text-[24.25px]" unit="text-base" />
          </p>
        </div>
      </div>
    </section>
  );
}

const EVENT_TITLE: Record<string, string> = {
  pending: 'Đơn hàng đã được đặt thành công',
  processing: 'Đơn hàng đã được xác nhận',
  shipping: 'Đơn hàng đã được bàn giao cho đơn vị vận chuyển',
  delivered: 'Đơn hàng đã được giao thành công',
  cancelled: 'Đơn hàng đã bị hủy',
};

const EVENT_NOTE: Record<string, string> = {
  pending: 'Shop sẽ sớm xác nhận đơn hàng của bạn.',
  processing: 'Shop đã xác nhận đơn hàng và đang tiến hành chuẩn bị.',
  shipping: 'Đơn hàng đang trên đường giao đến bạn.',
  delivered: 'Cảm ơn bạn đã mua sắm tại Nem Chua 36.',
  cancelled: '',
};

function HistoryCard({ order }: { order: OrderView }) {
  const events = [...order.logs];
  // Đơn cũ có thể chưa có dòng lịch sử "đặt hàng": dùng thời điểm tạo đơn.
  if (!events.some((log) => log.status === 'pending')) {
    events.unshift({ status: 'pending', note: '', createdAt: order.createdAt });
  }
  events.reverse(); // mới nhất lên đầu như Figma

  return (
    <section className={`${CARD} overflow-hidden bg-[#FDF6EB]`}>
      <h2 className="flex h-[51px] items-center gap-[14px] pl-7 text-[24.25px] font-medium text-[#0F4A1D]">
        <img src="/images/user/track-clock.svg" alt="" className="size-[31px]" />
        Lịch sử cập nhật
      </h2>
      <ol className="rounded-t-[14px] bg-[#FEFAF6] pt-[2px] pr-4 pb-2 pl-5 sm:pr-[25px] sm:pl-[37px]">
        {events.map((event, index) => (
          <li key={`${event.status}-${event.createdAt}-${index}`} className="relative flex flex-col py-2 pl-[38px] sm:flex-row">
            {index < events.length - 1 && (
              <span aria-hidden className="absolute top-5 -bottom-5 left-[4.75px] w-[2.5px] bg-[#1C6B2A]" />
            )}
            {index > 0 && <span aria-hidden className="absolute top-0 right-0 left-[38px] h-px bg-[#E9E3DA]" />}
            <img src="/images/user/track-marker.svg" alt="" className="absolute top-[14px] left-0 size-3" />
            <p
              className={`shrink-0 text-base leading-[1.21] sm:w-[206px] ${
                index === 0 ? 'font-semibold text-[#0F4A1D]' : 'font-medium text-[#262626]'
              }`}
            >
              {formatTimeDateVN(event.createdAt)}
            </p>
            <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
              <p className="text-base leading-[1.21] font-medium text-[#141414]">
                {EVENT_TITLE[event.status] ?? event.status}
              </p>
              {(event.note || EVENT_NOTE[event.status]) && (
                <p className="text-[13px] leading-[1.21] text-[#555]">{event.note || EVENT_NOTE[event.status]}</p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ---------- Cột phải: giao hàng, thanh toán, hỗ trợ ---------- */

function InfoRow({ icon, label, children, last = false }: { icon: string; label: string; children: ReactNode; last?: boolean }) {
  return (
    <div className={`flex items-start gap-[13px] py-[9px] pl-[6px] ${last ? '' : 'border-b border-[#E9E3DA]'}`}>
      <img src={icon} alt="" className="mt-px size-[18px] shrink-0" />
      <p className="w-[120px] shrink-0 text-[14.5px] leading-5 text-[#3A3A3A] sm:w-[145px]">{label}</p>
      <div className="min-w-0 flex-1 text-base leading-5 text-[#141414]">{children}</div>
    </div>
  );
}

function SideCardHeader({ icon, iconSize, title, className }: { icon: string; iconSize: string; title: string; className: string }) {
  return (
    <h2 className={`relative flex items-center bg-[#FDF6EA] font-medium text-[#0F4A1D] ${className}`}>
      <img src={icon} alt="" className={iconSize} />
      {title}
    </h2>
  );
}

function DeliveryCard({ order }: { order: OrderView }) {
  return (
    <section className={`${CARD} overflow-hidden bg-[#FEFCF8]`}>
      <SideCardHeader
        icon="/images/user/track-pin-f.svg"
        iconSize="size-[30px]"
        title="Thông tin giao hàng"
        className="h-[59px] gap-[13px] pl-[26px] text-[22.75px]"
      />
      <div className="px-4 pt-[7px] pb-3 sm:px-6">
        <InfoRow icon="/images/user/track-user.svg" label="Người nhận">
          {order.receiverName}
        </InfoRow>
        <InfoRow icon="/images/user/track-phone.svg" label="Số điện thoại">
          {formatPhone(order.receiverPhone)}
        </InfoRow>
        <InfoRow icon="/images/user/track-pin.svg" label="Địa chỉ nhận hàng" last={!order.note}>
          <span className="text-[15px]">{order.shippingAddress}</span>
        </InfoRow>
        {order.note && (
          <InfoRow icon="/images/user/icon-paper-write.svg" label="Ghi chú" last>
            <span className="text-[15px]">{order.note}</span>
          </InfoRow>
        )}
      </div>
    </section>
  );
}

function PaymentCard({ order }: { order: OrderView }) {
  return (
    <section className={`${CARD} overflow-hidden bg-[#FEFCF8]`}>
      <div className="relative">
        <SideCardHeader
          icon="/images/user/track-card-32.svg"
          iconSize="size-8"
          title="Thanh toán"
          className="h-[53px] gap-[15px] pl-[30px] text-[22.75px]"
        />
        <img
          src="/images/user/orders-cloud.webp"
          alt=""
          className="pointer-events-none absolute top-[6px] right-[13px] h-[45px] w-[108px] object-contain"
        />
      </div>
      <div className="px-4 pt-[3px] pb-5 sm:px-6">
        <div className="flex items-start gap-[13px] border-b border-[#E9E3DA] py-[9px] pl-[6px]">
          <img src="/images/user/track-card-18.svg" alt="" className="mt-px size-[18px] shrink-0" />
          <p className="shrink-0 text-[14.5px] leading-5 text-[#3A3A3A]">Phương thức thanh toán</p>
          <p className="min-w-0 flex-1 text-base leading-5 text-[#141414]">
            {order.paymentMethod.toLowerCase() === 'cod' ? 'Thanh toán khi nhận hàng (COD)' : order.paymentMethod}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-[13px] pt-[7px] pl-[6px]">
          <img src="/images/user/track-circle-check.svg" alt="" className="size-5" />
          <p className="w-[171px] text-[15px] text-[#3A3A3A]">Trạng thái thanh toán</p>
          <p className="flex h-[34px] items-center gap-[9px] rounded-[17px] bg-[#E5EBCD] pr-[15px] pl-[11px] text-[14.75px] font-medium whitespace-nowrap text-[#0F3D17]">
            <img src="/images/user/track-circle-check-f.svg" alt="" className="size-[23px]" />
            {order.paymentStatus === 'paid' ? 'Đã thanh toán' : 'Chưa thanh toán'}
          </p>
        </div>
      </div>
    </section>
  );
}

function SupportCard({ order }: { order: OrderView }) {
  const reorderItems = order.items.map(({ kind, refId, quantity }) => ({ kind, refId, quantity }));
  return (
    <section className={`${CARD} overflow-hidden bg-[#FEFCF8]`}>
      <SideCardHeader
        icon="/images/user/track-headset.svg"
        iconSize="size-[35px]"
        title="Cần hỗ trợ?"
        className="h-[52px] gap-[14px] pl-[29px] text-[24.25px]"
      />
      <div className="relative flex flex-col gap-[25px] px-4 pt-[9px] pb-[71px] sm:pr-[19px] sm:pl-[31px]">
        <img
          src="/images/user/track-landscape.webp"
          alt=""
          className="pointer-events-none absolute right-px bottom-px left-[3px] h-[68px] w-[calc(100%-4px)] object-cover object-right"
        />
        <img
          src="/images/user/track-tree.webp"
          alt=""
          className="pointer-events-none absolute right-px bottom-[69px] h-14 w-[92px]"
        />
        <p className="relative text-[16.25px] leading-[23px] text-[#333] sm:max-w-[440px]">
          Bạn cần trợ giúp về đơn hàng? Đội ngũ Nem Chua 36 luôn sẵn sàng hỗ trợ bạn.
        </p>
        <div className="relative flex flex-col items-center gap-6">
          <div className="flex w-full flex-col gap-3 sm:flex-row">
            <Link
              href={`/chat?order=${order.code}`}
              className="flex h-[46px] items-center justify-center gap-[15px] rounded-[23px] bg-[#155F22] px-7 text-[16.25px] font-medium whitespace-nowrap text-white hover:bg-[#124F1C] sm:w-[229px]"
            >
              <img src="/images/user/track-message.svg" alt="" className="size-6" />
              Liên hệ shop
            </Link>
            <ReorderButton
              items={reorderItems}
              className="flex h-[46px] items-center justify-center gap-[15px] rounded-[23px] border-[1.5px] border-[#2E6A36] bg-[#F1F4DF] px-7 text-[15.25px] font-semibold whitespace-nowrap text-[#1C1C1C] hover:bg-[#E6EBCB] disabled:opacity-50 sm:w-[234px]"
            >
              <img src="/images/user/track-cart.svg" alt="" className="size-6" />
              Mua lại
            </ReorderButton>
          </div>
          <Link
            href="/account/orders"
            className="flex h-[46px] w-full items-center justify-center gap-[15px] rounded-[23px] border-[1.5px] border-[#2E6A36] bg-[#FFFDF7] px-7 text-[16.25px] font-medium whitespace-nowrap text-[#1C1C1C] hover:bg-[#F6F3E6] sm:w-[329px]"
          >
            <img src="/images/user/track-arrow-left.svg" alt="" className="size-6" />
            Quay lại đơn hàng của tôi
          </Link>
          {order.status === 'pending' && (
            <CancelOrderButton
              code={order.code}
              className="-mt-2 text-base font-semibold text-[#104523] underline underline-offset-2 hover:text-danger-dark"
            >
              Hủy đơn hàng
            </CancelOrderButton>
          )}
        </div>
      </div>
    </section>
  );
}

export function OrderTrackingView({ order }: { order: OrderView }) {
  return (
    <div className="bg-[#FAF3E9]">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-[19px] px-4 pt-5 pb-16 md:px-8 xl:px-[72px] xl:pb-[27px]">
        <StatusCard order={order} />
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:gap-[23px]">
          <div className="flex min-w-0 flex-col gap-4 xl:w-[750px] xl:shrink-0">
            <ProductsCard order={order} />
            <HistoryCard order={order} />
          </div>
          <div className="flex min-w-0 flex-col gap-[15px] xl:w-[524px] xl:shrink-0">
            <DeliveryCard order={order} />
            <PaymentCard order={order} />
            <SupportCard order={order} />
          </div>
        </div>
      </div>
    </div>
  );
}
