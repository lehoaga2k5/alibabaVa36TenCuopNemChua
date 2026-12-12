'use client';

/**
 * Khung Chat với cửa hàng — Figma 657:8547.
 * Tin nhắn là dữ liệu thật trong bảng chat_messages; không có trả lời tự động.
 * Trang tự đọc lại cuộc trò chuyện mỗi 15 giây để thấy câu trả lời mới của shop.
 * Không làm nút gửi ảnh / đính kèm / biểu tượng cảm xúc vì bảng chat_messages chỉ lưu chữ.
 */

import { CheckCircle2, Clock, Package, XCircle } from 'lucide-react';
import Link from 'next/link';
import { Fragment, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import type { RelatedOrderCard } from '@/actions/user/chat-queries';
import { fetchChatMessagesAction, sendChatMessageAction } from '@/actions/user/chat';
import type { OrderStatus } from './order-status';
import {
  CHAT_MAX_LENGTH,
  dayKeyVN,
  dayLabelVN,
  FAQ_QUESTIONS,
  timeVN,
  type ChatMessageView,
} from './chat-rules';

const POLL_MS = 15_000;

const STORE_FEATURES = [
  { text: 'Phản hồi trong vài phút', icon: '/images/user/chat-bolt.svg' },
  { text: 'Hỗ trợ đặt hàng, tư vấn sản phẩm', icon: '/images/user/chat-headset.svg' },
  { text: 'Giải đáp đổi trả, vận chuyển', icon: '/images/user/chat-box.svg' },
];

const ORDER_BADGE: Record<OrderStatus, { label: string; className: string; icon: ReactNode }> = {
  pending: {
    label: 'Chờ xác nhận',
    className: 'bg-[#FFF3D6] text-[#A86A12]',
    icon: <Clock className="size-[17px]" strokeWidth={2.2} aria-hidden />,
  },
  processing: {
    label: 'Đang chuẩn bị',
    className: 'bg-[#FEECD3] text-[#D3581C]',
    icon: <Package className="size-[17px]" strokeWidth={2.2} aria-hidden />,
  },
  shipping: {
    label: 'Đang giao hàng',
    className: 'bg-[#FEECD3] text-[#D3581C]',
    icon: <img src="/images/user/chat-truck-filled.svg" alt="" className="size-[18px]" />,
  },
  delivered: {
    label: 'Đã giao hàng',
    className: 'bg-[#EBF8C4] text-[#0C420C]',
    icon: <CheckCircle2 className="size-[17px]" strokeWidth={2.2} aria-hidden />,
  },
  cancelled: {
    label: 'Đã hủy',
    className: 'bg-[#FDE3DC] text-[#A50302]',
    icon: <XCircle className="size-[17px]" strokeWidth={2.2} aria-hidden />,
  },
};

function OnlineStatus({ open, className = '' }: { open: boolean; className?: string }) {
  return (
    <p className={`flex items-center gap-[9px] text-[15.8px] leading-5 ${open ? 'text-[#2F6E37]' : 'text-[#6B6B6B]'} ${className}`}>
      {open ? (
        <img src="/images/user/chat-dot.svg" alt="" className="size-[11px]" />
      ) : (
        <span aria-hidden className="size-[11px] rounded-full bg-[#B5B5B5]" />
      )}
      {open ? 'Đang hoạt động' : 'Ngoài giờ làm việc'}
    </p>
  );
}

function SectionTitle({ icon, children, className = '' }: { icon: string; children: ReactNode; className?: string }) {
  return (
    <h2 className={`flex w-full items-center gap-[9.6px] text-[19.2px] leading-6 font-bold text-[#CF4A14] ${className}`}>
      <img src={icon} alt="" className="size-[30px]" />
      {children}
    </h2>
  );
}

function CustomerBubble({ message }: { message: ChatMessageView }) {
  return (
    <div className="flex justify-end gap-[14px] pt-2">
      <div className="flex max-w-[min(78%,620px)] flex-col items-end gap-[3.4px] rounded-2xl bg-[#FEF0DE] px-4 pt-[10.3px] pb-[8.3px] md:px-5">
        <p className="w-full text-[15.3px] leading-[21px] break-words whitespace-pre-wrap text-[#2E2D2B]">{message.content}</p>
        <p className="flex items-center gap-2 text-xs leading-[14px] text-[#7D7D77]">
          {timeVN(message.createdAt)}
          <img src="/images/user/chat-check-check.svg" alt="Đã gửi" className="size-4" />
        </p>
      </div>
      <span className="flex size-10 shrink-0 items-end justify-center overflow-hidden rounded-[20px] bg-gradient-to-b from-[#EED6C6] to-[#DDB297]">
        <img src="/images/user/chat-person.svg" alt="" className="size-[34px]" />
      </span>
    </div>
  );
}

function ShopBubble({ message }: { message: ChatMessageView }) {
  return (
    <div className="flex gap-3 pt-[13px]">
      <img src="/images/user/chat-logo.webp" alt="Nem Chua 36" className="size-[46px] shrink-0 rounded-[23px]" />
      <div className="flex max-w-[min(78%,620px)] flex-col items-end gap-[0.9px] rounded-2xl border border-[#ECE8E4] bg-white pt-[11px] pr-5 pb-[9.1px] pl-4 drop-shadow-[0px_2px_4px_#0000000A] md:pl-[20.5px]">
        <p className="w-full text-[15.3px] leading-[21px] break-words whitespace-pre-wrap text-[#2F2F32]">{message.content}</p>
        <p className="text-xs leading-[14px] text-[#797E84]">{timeVN(message.createdAt)}</p>
      </div>
    </div>
  );
}

function OrderCardView({ order }: { order: RelatedOrderCard }) {
  const badge = ORDER_BADGE[order.status];
  return (
    <Link
      href={`/account/orders/${order.code}`}
      className="flex w-full items-center gap-3 rounded-[14px] border border-[#EEE7DF] bg-[#FEFBF8] py-3 pr-[2px] pl-[9px] hover:border-[#E0D2C2] xl:w-[334px]"
    >
      {order.imageUrl ? (
        <img src={order.imageUrl} alt="" className="size-[88px] shrink-0 rounded-[10px] object-cover" />
      ) : (
        <span className="size-[88px] shrink-0 rounded-[10px] bg-surface" />
      )}
      <span className="flex min-w-0 flex-1 flex-col items-start gap-[5.4px]">
        <span className="w-full truncate text-[15px] leading-[18px] font-bold text-[#111]">{order.itemName}</span>
        <span className="text-[15px] leading-[18px] text-[#51565D]">
          x{order.quantity}
          {order.otherItems > 0 && <span className="text-[13px]"> và {order.otherItems} sản phẩm khác</span>}
        </span>
        <span className="text-[13px] leading-4 text-[#8A8A89]">Đơn hàng: #{order.code}</span>
        <span
          className={`flex h-[26px] items-center gap-1 rounded-[13px] pr-[11px] pl-[10.5px] text-sm leading-[17px] font-medium ${badge.className}`}
        >
          {badge.icon}
          {badge.label}
        </span>
      </span>
      <img src="/images/user/chat-chevron-right.svg" alt="" className="size-[26px] shrink-0" />
    </Link>
  );
}

export function ChatView({
  initialMessages,
  orderCode,
  relatedOrder,
  open,
  hours,
  phone,
  fontClassName,
}: {
  initialMessages: ChatMessageView[];
  /** Mã đơn từ ?order= (đã kiểm tra quyền xem). Tin nhắn gửi đi sẽ gắn kèm mã này cho ADMIN. */
  orderCode: string | null;
  relatedOrder: RelatedOrderCard | null;
  open: boolean;
  hours: string;
  phone: string;
  fontClassName: string;
}) {
  const [messages, setMessages] = useState(initialMessages);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const sendingRef = useRef(false);
  const listRef = useRef<HTMLDivElement>(null);
  const lastId = messages.at(-1)?.id ?? 0;

  // Tin mới (gửi hoặc shop trả lời) → cuộn xuống cuối khung tin nhắn.
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [lastId]);

  // Đọc lại cuộc trò chuyện định kỳ khi tab đang mở.
  useEffect(() => {
    const timer = window.setInterval(async () => {
      if (document.visibilityState !== 'visible' || sendingRef.current) return;
      try {
        const result = await fetchChatMessagesAction();
        if (result.ok && result.messages && !sendingRef.current) setMessages(result.messages);
      } catch {
        // Mất mạng tạm thời: lần sau đọc lại.
      }
    }, POLL_MS);
    return () => window.clearInterval(timer);
  }, []);

  async function send(content: string) {
    const value = content.trim();
    if (sendingRef.current) return;
    if (!value) {
      setError('Vui lòng nhập nội dung tin nhắn.');
      return;
    }
    sendingRef.current = true;
    setPending(true);
    setError('');
    try {
      const result = await sendChatMessageAction(value, orderCode);
      if (result.ok && result.messages) {
        setMessages(result.messages);
        setText('');
      } else {
        setError(result.message ?? 'Không gửi được tin nhắn. Vui lòng thử lại.');
      }
    } catch {
      setError('Không gửi được tin nhắn. Vui lòng kiểm tra kết nối mạng rồi thử lại.');
    } finally {
      sendingRef.current = false;
      setPending(false);
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void send(text);
  }

  const telHref = `tel:${phone.replace(/[^\d+]/g, '')}`;

  return (
    <div className={`bg-[#FAF3E9] ${fontClassName}`}>
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-[13px] px-4 pb-12 md:px-8 xl:flex-row xl:items-stretch xl:px-[47px] xl:pb-0">
        <section
          aria-label="Trò chuyện với Nem Chua 36"
          className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#EEEAE5] bg-[#FEFDFB] shadow-[0px_6px_22px_0px_#8C6A3C12] xl:max-w-[963px] xl:flex-1"
        >
          <header className="flex h-[84px] shrink-0 items-start justify-between border-b border-[#ECE9E6] pt-[13px] pr-4 pl-4 md:pr-[29.5px] md:pl-[23px]">
            <div className="flex items-start gap-4 md:gap-[22.5px]">
              <img src="/images/user/chat-logo.webp" alt="" className="size-14 rounded-full md:size-[66px]" />
              <div className="flex flex-col gap-[3.7px] pt-[5px]">
                <p className="text-[21.7px] leading-[27px] font-bold text-[#0B4A13]">Nem Chua 36</p>
                <OnlineStatus open={open} />
              </div>
            </div>
            <div className="flex items-center gap-[19px] pt-[14.5px]">
              <a href={telHref} aria-label={`Gọi cho cửa hàng: ${phone}`} title={`Gọi ${phone}`} className="rounded-md hover:opacity-70">
                <img src="/images/user/chat-phone.svg" alt="" className="size-[26px]" />
              </a>
              <Link href="/contact" aria-label="Thông tin liên hệ cửa hàng" title="Thông tin liên hệ" className="rounded-md hover:opacity-70">
                <img src="/images/user/chat-info.svg" alt="" className="size-[27px]" />
              </Link>
            </div>
          </header>

          <div
            ref={listRef}
            role="log"
            aria-live="polite"
            className="flex h-[60vh] min-h-[360px] flex-col overflow-y-auto px-3 pt-[11px] pb-3 md:px-[26px] xl:h-[459px] xl:min-h-0"
          >
            {messages.length === 0 ? (
              <div className="m-auto flex max-w-[460px] flex-col items-center gap-2 px-4 text-center">
                <img src="/images/user/chat-logo.webp" alt="" className="size-[66px] rounded-full" />
                <p className="text-lg leading-6 font-bold text-[#0B4A13]">Bắt đầu trò chuyện với Nem Chua 36</p>
                <p className="text-[15px] leading-[21px] text-[#535F6C]">
                  Gửi câu hỏi của bạn hoặc chọn một câu hỏi thường gặp bên dưới. Nhân viên cửa hàng sẽ trả lời trong giờ
                  làm việc <span className="whitespace-nowrap">{hours}</span>.
                </p>
              </div>
            ) : (
              messages.map((message, index) => {
                const newDay = index === 0 || dayKeyVN(messages[index - 1].createdAt) !== dayKeyVN(message.createdAt);
                return (
                  <Fragment key={message.id}>
                    {newDay && (
                      <div className={`flex justify-center md:pl-[27px] ${index === 0 ? '' : 'pt-4'}`}>
                        <span className="rounded-full border border-[#E7E5E3] bg-[#FDFCFC] px-[14px] pt-[7.4px] pb-[5.6px] text-[13.5px] leading-4 font-medium text-[#303237]">
                          {dayLabelVN(message.createdAt)}
                        </span>
                      </div>
                    )}
                    {message.role === 'customer' ? <CustomerBubble message={message} /> : <ShopBubble message={message} />}
                  </Fragment>
                );
              })
            )}
          </div>

          <div className="flex shrink-0 flex-col gap-2 px-4 pt-1 md:flex-row md:items-start md:gap-[18px] md:pr-2 md:pl-[22px] md:pt-0 min-[1400px]:pr-0">
            <p className="shrink-0 text-[14.3px] leading-6 font-semibold text-[#1B1C1D] md:leading-[45px]">
              Câu hỏi thường gặp:
            </p>
            {/* Figma: 4 câu hỏi trên một dòng, cách nhau 11.7px; thanh cuộn Windows làm khung hẹp 15px nên giảm còn 8px. */}
            <div className="flex gap-[11.7px] overflow-x-auto pb-[6px] md:flex-wrap md:overflow-visible md:pb-0 min-[1400px]:flex-nowrap min-[1400px]:gap-2">
              {FAQ_QUESTIONS.map((faq) => (
                <button
                  key={faq.text}
                  type="button"
                  disabled={pending}
                  onClick={() => void send(faq.text)}
                  className="flex shrink-0 items-center gap-[6.5px] rounded-full border border-[#F8D9BF] bg-[#FEF4E8] pt-[7.5px] pr-[14px] pb-[11.5px] pl-[15px] text-sm leading-[18px] whitespace-nowrap text-[#D4572A] hover:bg-[#FDEBD6] disabled:opacity-60"
                >
                  <img src={faq.icon} alt="" className="size-[18px]" />
                  {faq.text}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={onSubmit} className="flex shrink-0 flex-col pt-[14px] pr-[14px] pb-4 pl-4 md:pl-[28.3px]">
            <div className="flex items-center gap-3">
              <label htmlFor="chat-input" className="sr-only">
                Tin nhắn cho Nem Chua 36
              </label>
              <input
                id="chat-input"
                value={text}
                onChange={(event) => {
                  setText(event.target.value.slice(0, CHAT_MAX_LENGTH));
                  if (error) setError('');
                }}
                maxLength={CHAT_MAX_LENGTH}
                autoComplete="off"
                placeholder="Nhập tin nhắn cho Nem Chua 36..."
                className="h-12 min-w-0 flex-1 rounded-3xl border border-[#E4E4E4] bg-white pr-[11.5px] pl-[21.5px] text-[16.4px] leading-5 text-[#2E2D2B] outline-none placeholder:text-[#8E8E8F] focus:border-[#E35D1C]"
              />
              <button
                type="submit"
                disabled={pending}
                aria-label="Gửi tin nhắn"
                className="flex h-[46px] w-[62px] shrink-0 items-center justify-center rounded-xl bg-[#E35D1C] drop-shadow-[0px_4px_5px_#E35D1C38] hover:bg-[#CF5216] disabled:opacity-60"
              >
                <img src="/images/user/chat-send.svg" alt="" className="size-[26px]" />
              </button>
            </div>
            {error && (
              <p role="alert" className="mt-2 pl-2 text-sm text-[#D44300]">
                {error}
              </p>
            )}
          </form>
        </section>

        <aside className="flex flex-col items-center rounded-2xl border border-[#EFEAE4] bg-[#FEFBF7] px-4 pt-8 pb-6 drop-shadow-[0px_6px_11px_#8C6A3C12] md:pr-[23px] md:pl-[22.5px] xl:w-[370px] xl:shrink-0 xl:pt-[32.2px]">
          <SectionTitle icon="/images/user/chat-store.svg">Thông tin cửa hàng</SectionTitle>
          <div className="flex w-full items-start gap-[14.5px] pt-[10px]">
            <img src="/images/user/chat-logo.webp" alt="" className="size-[82px] rounded-full" />
            <div className="flex flex-col gap-[1.7px] pt-[3.2px]">
              <p className="text-[19.7px] leading-6 font-bold text-[#111]">Nem Chua 36</p>
              <p className="text-[14.6px] leading-[18px] text-[#313033]">Đặc sản Thanh Hóa</p>
              <OnlineStatus open={open} className="pt-2" />
            </div>
          </div>
          <ul className="flex w-full flex-col gap-[7.5px] pt-[18px] pb-[29px]">
            {STORE_FEATURES.map((feature) => (
              <li
                key={feature.text}
                className="flex h-9 items-center gap-[15px] rounded-[18px] bg-[#FDF2E4] pr-4 pl-[15.5px] text-[14.5px] leading-[18px] text-[#353533]"
              >
                <img src={feature.icon} alt="" className="size-[26px]" />
                {feature.text}
              </li>
            ))}
          </ul>
          <span aria-hidden className="h-[2px] w-full shrink-0 bg-[#EDE8E2]" />
          <SectionTitle icon="/images/user/chat-orders.svg" className="pt-[23.5px] pb-[15.5px]">
            Đơn hàng liên quan
          </SectionTitle>
          {relatedOrder ? (
            <OrderCardView order={relatedOrder} />
          ) : (
            <div className="w-full rounded-[14px] border border-dashed border-[#E6DACB] px-4 py-5 text-center text-sm leading-5 text-[#51565D]">
              Chưa có đơn hàng nào gắn với cuộc trò chuyện. Bấm “Liên hệ shop” ở trang đơn hàng để gửi kèm mã đơn.
              <Link href="/account/orders" className="mt-2 block font-semibold text-[#CF4A14] hover:underline">
                Xem đơn hàng của tôi
              </Link>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
