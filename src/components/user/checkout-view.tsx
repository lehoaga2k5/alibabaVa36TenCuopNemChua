'use client';

/**
 * Trang Thanh toán (Figma 522:4423 – có địa chỉ, 376:1435 – chưa có địa chỉ, 522:3994 – đang sửa địa chỉ).
 * Mọi con số hiển thị ở đây đều lấy từ server (quoteCheckoutAction); khi đặt hàng server tính lại lần nữa.
 */

import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  placeOrderAction,
  quoteCheckoutAction,
  type CheckoutQuote,
  type PlaceOrderResult,
} from '@/actions/user/checkout';
import { useCart } from './cart-provider';
import { CheckoutReceiver, type Receiver } from './checkout-receiver';
import { formatPrice } from './format';
import { OrderSuccessDialog } from './order-success-dialog';
import { withTimeout } from './with-timeout';

const CARD = 'rounded-[13.7px] bg-[#FDFAF6] drop-shadow-[0px_2px_3.5px_#8A633617]';
const INPUT =
  'w-full rounded-[8.2px] border-[0.89px] border-[#C9CED0] bg-[#FBF9F7] px-[19.2px] text-[15px] leading-[18px] text-ink placeholder:text-[#393939] outline-none focus:border-primary-focus focus:ring-2 focus:ring-primary-focus/20';

interface PlacedOrder {
  result: PlaceOrderResult;
  quote: CheckoutQuote;
}

function CardTitle({ icon, title, extra }: { icon: ReactNode; title: string; extra?: string }) {
  return (
    <div className="flex items-center gap-[17.8px]">
      {icon}
      <h2 className="text-[18.5px] leading-[1.2] font-bold text-primary">
        {title}
        {extra && <span className="ml-[17.8px] text-[15.75px] font-normal text-ink-secondary">{extra}</span>}
      </h2>
    </div>
  );
}

function CircleIcon({ src, className, bg }: { src: string; className: string; bg: string }) {
  return (
    <span className={`grid size-9 shrink-0 place-items-center rounded-full ${bg}`}>
      <img src={src} alt="" className={className} />
    </span>
  );
}

function CheckoutSteps() {
  return (
    <ol aria-label="Các bước đặt hàng" className="flex items-center">
      <li className="flex items-center">
        <span className="grid size-10 place-items-center rounded-full bg-primary-soft">
          <img src="/images/user/step-cart.svg" alt="" className="size-6" />
        </span>
        <span className="sr-only">Giỏ hàng (đã xong)</span>
        <span aria-hidden className="mx-3 h-0.5 w-12 bg-primary-focus sm:mx-8 sm:w-[99px]" />
      </li>
      <li className="flex items-center" aria-current="step">
        <span className="grid size-10 place-items-center rounded-full bg-primary">
          <img src="/images/user/step-pin-white.svg" alt="" className="h-[21.5px] w-[17.5px]" />
        </span>
        <span className="sr-only">Thông tin giao hàng (đang làm)</span>
        <span aria-hidden className="mx-3 h-0.5 w-12 bg-[#BFBFBF] sm:mx-8 sm:w-[99px]" />
      </li>
      <li className="flex items-center">
        <span className="grid size-10 place-items-center rounded-full border border-[#BFBFBF]">
          <img src="/images/user/step-check.svg" alt="" className="size-6" />
        </span>
        <span className="sr-only">Hoàn tất</span>
      </li>
    </ol>
  );
}

/** Bộ chọn số lượng nhỏ trong danh sách món (Figma: 97×31.5, viền #E2DED6). */
function SmallStepper({
  value,
  max,
  label,
  onChange,
}: {
  value: number;
  max: number;
  label: string;
  onChange: (next: number) => void;
}) {
  const button = 'grid size-6 place-items-center rounded-full text-[17.8px] leading-none text-ink hover:bg-surface disabled:opacity-35 disabled:hover:bg-transparent';
  return (
    <div className="flex h-[31.5px] w-[97.3px] shrink-0 items-center justify-between rounded-[16.4px] border-[0.89px] border-[#E2DED6] bg-[#FDFAF6] px-[6px]">
      <button type="button" className={button} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label={`Giảm số lượng ${label}`}>
        −
      </button>
      <span className="text-[16.4px] font-bold text-ink" aria-live="polite">
        {value}
      </span>
      <button type="button" className={button} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={`Tăng số lượng ${label}`}>
        +
      </button>
    </div>
  );
}

export function CheckoutView({ initialReceiver }: { initialReceiver: Receiver }) {
  const { lines, isLoaded, setQuantity, removeItem, clearCart } = useCart();

  const [receiver, setReceiver] = useState<Receiver>(initialReceiver);
  const [editingReceiver, setEditingReceiver] = useState(false);
  const receiverRef = useRef<HTMLDivElement>(null);

  const [voucherInput, setVoucherInput] = useState('');
  const [voucherCode, setVoucherCode] = useState('');
  const [voucherNotice, setVoucherNotice] = useState('');
  const [note, setNote] = useState('');

  // Báo giá từ server, gắn với "khóa" của giỏ + mã giảm giá lúc hỏi giá.
  const requestKey = JSON.stringify([lines, voucherCode]);
  const [quoteState, setQuoteState] = useState<{ key: string; quote: CheckoutQuote } | null>(null);
  const [quoteFailed, setQuoteFailed] = useState(false);

  const [placing, setPlacing] = useState(false);
  const submittingRef = useRef(false);
  const [orderError, setOrderError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<PlaceOrderResult['fieldErrors']>();
  const [placed, setPlaced] = useState<PlacedOrder | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Lấy giá mới nhất. Quá 15 giây hoặc lỗi thì tự thử lại 2 lần, sau đó hiện nút "Thử lại".
  const [quoteAttempt, setQuoteAttempt] = useState(0);
  const quoteRetriesRef = useRef(0);
  useEffect(() => {
    quoteRetriesRef.current = 0;
  }, [requestKey]);
  useEffect(() => {
    if (!isLoaded) return;
    let cancelled = false;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    withTimeout(quoteCheckoutAction(lines, voucherCode), 15_000)
      .then((quote) => {
        if (cancelled) return;
        setQuoteState({ key: requestKey, quote });
        setQuoteFailed(false);
      })
      .catch(() => {
        if (cancelled) return;
        setQuoteFailed(true);
        if (quoteRetriesRef.current < 2) {
          retryTimer = setTimeout(() => {
            quoteRetriesRef.current += 1;
            setQuoteAttempt((n) => n + 1);
          }, 3_000);
        }
      });
    return () => {
      cancelled = true;
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, [isLoaded, lines, voucherCode, requestKey, quoteAttempt]);

  function retryQuote() {
    quoteRetriesRef.current = 0;
    setQuoteFailed(false);
    setQuoteAttempt((n) => n + 1);
  }

  const quote = quoteState?.quote ?? null;
  const isFresh = quoteState?.key === requestKey;

  // Món đã bị xóa khỏi cửa hàng thì bỏ khỏi giỏ (server không còn trả về món đó).
  useEffect(() => {
    if (!quote || !isFresh || placed) return;
    const known = new Set(quote.items.map((item) => item.key));
    lines
      .filter((line) => !known.has(`${line.kind}-${line.id}`))
      .forEach((line) => removeItem(line.kind, line.id));
  }, [quote, isFresh, placed, lines, removeItem]);

  // Mã hợp lệ thì hiện ở dòng "Đã áp dụng" và làm trống ô nhập (như Figma).
  const appliedCode = isFresh ? quote?.voucherCode : null;
  useEffect(() => {
    if (appliedCode && appliedCode === voucherCode) setVoucherInput('');
  }, [appliedCode, voucherCode]);

  function applyVoucher() {
    const code = voucherInput.trim().toUpperCase();
    if (!code) {
      setVoucherNotice('Vui lòng nhập mã giảm giá.');
      return;
    }
    setVoucherNotice('');
    setVoucherCode(code);
  }

  function removeVoucher() {
    setVoucherCode('');
    setVoucherInput('');
    setVoucherNotice('');
  }

  const receiverReady = receiver.name !== '' && receiver.phone !== '' && receiver.address !== '';

  async function placeOrder() {
    if (submittingRef.current || !quote || !isFresh) return;
    if (!receiverReady) {
      setEditingReceiver(true);
      setOrderError('Vui lòng thêm thông tin nhận hàng trước khi đặt hàng.');
      receiverRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    submittingRef.current = true;
    setPlacing(true);
    setOrderError('');
    setFieldErrors(undefined);
    try {
      const result = await placeOrderAction({
        lines,
        receiverName: receiver.name,
        receiverPhone: receiver.phone,
        shippingAddress: receiver.address,
        note,
        voucherCode: quote.voucherCode ?? '',
      });
      if (result.ok && result.orderCode) {
        setPlaced({ result, quote });
        setDialogOpen(true);
        clearCart();
      } else {
        setOrderError(result.message);
        setFieldErrors(result.fieldErrors);
        if (result.fieldErrors) receiverRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } catch {
      setOrderError('Không gửi được đơn hàng. Vui lòng kiểm tra kết nối mạng rồi bấm Đặt hàng lại.');
    } finally {
      submittingRef.current = false;
      setPlacing(false);
    }
  }

  // Sau khi đặt xong: giỏ đã được xóa, phía sau popup vẫn giữ nội dung đơn vừa đặt.
  const view = placed ? placed.quote : quote;
  const items = view?.items ?? [];
  const isLoading = !placed && (!isLoaded || (lines.length > 0 && !quote));
  const isEmpty = !placed && isLoaded && lines.length === 0;
  const hasProblem = items.some((item) => item.problem);
  const codEnabled = view?.codEnabled ?? true;
  const canPlace = !placed && !placing && isFresh && items.length > 0 && !hasProblem && codEnabled;
  const detailHref = placed?.result.orderCode ? `/account/orders/${placed.result.orderCode}` : '/account/orders';

  return (
    <div className="bg-[#FEF7EC]">
      <div className="mx-auto w-full max-w-[1440px] px-4 pt-3 pb-16 md:px-8 xl:px-16 xl:pb-[106px]">
        <div className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:gap-0 xl:h-[94.5px] xl:py-0">
          <h1 className="text-[30px] leading-[44px] font-bold text-primary sm:w-[300px] sm:text-4xl lg:w-[468.5px]">Thanh toán</h1>
          <CheckoutSteps />
        </div>

        {isEmpty ? (
          <section className={`${CARD} mx-auto mt-4 flex max-w-[640px] flex-col items-center gap-4 px-6 py-12 text-center`}>
            <span className="grid size-16 place-items-center rounded-full bg-[#E3F1CF]">
              <img src="/images/user/step-cart.svg" alt="" className="size-9" />
            </span>
            <h2 className="text-xl leading-7 font-semibold text-ink">Giỏ hàng của bạn đang trống</h2>
            <p className="text-base leading-6 text-ink-secondary">Hãy chọn vài món nem trước khi thanh toán.</p>
            <Link
              href="/products"
              className="mt-2 flex h-12 items-center rounded-full bg-primary px-8 text-base font-semibold text-white hover:bg-primary-hover"
            >
              Xem sản phẩm
            </Link>
          </section>
        ) : (
          <div className="mt-[0.5px] flex flex-col gap-6 xl:flex-row xl:items-start xl:justify-between">
            <div className="flex min-w-0 flex-col gap-[12.3px] xl:w-[801.4px]">
              <div ref={receiverRef} className="scroll-mt-6">
                <CheckoutReceiver
                  receiver={receiver}
                  editing={editingReceiver && !placed}
                  onEdit={() => setEditingReceiver(true)}
                  onClose={() => setEditingReceiver(false)}
                  onSave={(next) => {
                    setReceiver(next);
                    setEditingReceiver(false);
                    setFieldErrors(undefined);
                    setOrderError('');
                  }}
                  serverErrors={fieldErrors}
                />
              </div>

              <section aria-label="Đơn hàng của bạn" className={`${CARD} px-4 pt-[4.1px] pb-[9px] sm:px-[21.9px]`}>
                <div className="flex h-[46.6px] items-center gap-[17.8px]">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#E3F1CF]">
                    <img src="/images/user/step-cart.svg" alt="" className="size-6" />
                  </span>
                  <h2 className="text-[18.5px] leading-[1.2] font-bold text-primary">Đơn hàng của bạn</h2>
                  <span className="text-[15.75px] text-ink-secondary">({items.length} sản phẩm)</span>
                </div>
                {isLoading ? (
                  <p className="py-6 text-center text-sm text-muted">Đang tải giỏ hàng...</p>
                ) : (
                  <ul className="divide-y-[0.96px] divide-[#E5E5DD]">
                    {items.map((item) => (
                      <li key={item.key} className="flex items-center gap-4 py-[4.5px] sm:min-h-[72.6px] sm:gap-[27.4px]">
                        <Link href={item.href} className="shrink-0">
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="h-[63.7px] w-[88.4px] rounded-[6.85px] object-cover"
                          />
                        </Link>
                        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-2 sm:flex-nowrap sm:gap-x-0">
                          <div className="min-w-0 basis-full sm:w-[253.4px] sm:shrink-0 sm:basis-auto sm:pr-3">
                            <Link href={item.href} className="block text-[16.4px] leading-[1.25] font-bold text-ink hover:text-primary">
                              {item.name}
                            </Link>
                            <p className="text-[14.4px] leading-[1.3] text-ink-secondary">{item.note}</p>
                            {item.problem && <p className="mt-0.5 text-[13px] leading-4 text-[#D44300]">{item.problem}</p>}
                          </div>
                          {placed ? (
                            <span className="text-[16.4px] font-bold text-ink">× {item.quantity}</span>
                          ) : (
                            <SmallStepper
                              value={item.quantity}
                              max={Math.max(item.maxQuantity, 1)}
                              label={item.name}
                              onChange={(next) => setQuantity(item.kind, item.id, next)}
                            />
                          )}
                          <p className="ml-auto text-right text-[18.4px] font-bold text-[#A50302] sm:ml-0 sm:flex-1 sm:pr-[26px]">
                            {formatPrice(item.unitPrice * item.quantity)}
                          </p>
                          {!placed && (
                            <button
                              type="button"
                              onClick={() => removeItem(item.kind, item.id)}
                              aria-label={`Xóa ${item.name} khỏi giỏ hàng`}
                              className="grid size-8 shrink-0 place-items-center rounded-full hover:bg-surface"
                            >
                              <img src="/images/user/icon-trash-24.svg" alt="" className="size-6" />
                            </button>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section aria-label="Mã giảm giá" className={`${CARD} flex flex-col px-4 pt-[2.74px] pb-[12.33px] sm:px-[24.66px]`}>
                <div className="flex h-[42.47px] items-center gap-[17.8px]">
                  <img src="/images/user/icon-tag-36.svg" alt="" className="size-9" />
                  <h2 className="text-[18.5px] leading-[1.2] font-bold text-primary">Mã giảm giá</h2>
                </div>
                <form
                  noValidate
                  onSubmit={(event) => {
                    event.preventDefault();
                    applyVoucher();
                  }}
                  className="my-[1.37px] flex gap-3 sm:gap-[19.2px]"
                >
                  <label htmlFor="voucher-code" className="sr-only">
                    Mã giảm giá
                  </label>
                  <input
                    id="voucher-code"
                    value={voucherInput}
                    onChange={(event) => {
                      setVoucherInput(event.target.value);
                      setVoucherNotice('');
                    }}
                    placeholder="Nhập mã giảm giá"
                    maxLength={40}
                    autoComplete="off"
                    disabled={placed !== null}
                    className={`${INPUT} h-[35.6px] uppercase placeholder:normal-case`}
                  />
                  <button
                    type="submit"
                    disabled={placed !== null}
                    className="h-[35.6px] w-[110px] shrink-0 rounded-[8.2px] bg-[#176627] text-[15px] font-bold text-white hover:bg-primary disabled:opacity-60 sm:w-[143.8px]"
                  >
                    Áp dụng
                  </button>
                </form>
                {(voucherNotice || (isFresh && quote?.voucherError)) && !placed && (
                  <p role="alert" className="mt-[6.85px] text-[13.7px] leading-5 text-[#D44300]">
                    {voucherNotice || quote?.voucherError}
                  </p>
                )}
                {view?.voucherCode && (
                  <div className="mt-[6.85px] flex min-h-[35.6px] items-center gap-[6px] rounded-[8.2px] bg-[#F2F7E2] pr-[16.4px] pl-3 sm:pl-[24.66px]">
                    <img src="/images/user/icon-voucher-ticket.svg" alt="" className="size-6 shrink-0" />
                    <p className="min-w-0 flex-1 text-[15px] text-primary">
                      Đã áp dụng: <strong className="text-[15.6px]">{view.voucherCode}</strong>
                    </p>
                    <span className="text-[16.4px] font-bold whitespace-nowrap text-primary">− {formatPrice(view.discount)}</span>
                    {!placed && (
                      <button
                        type="button"
                        onClick={removeVoucher}
                        aria-label={`Bỏ mã ${view.voucherCode}`}
                        className="ml-2 grid size-7 shrink-0 place-items-center rounded-full text-[20.5px] leading-none text-ink hover:bg-white/70 sm:ml-[13px]"
                      >
                        ×
                      </button>
                    )}
                  </div>
                )}
              </section>

              <section aria-label="Ghi chú đơn hàng" className={`${CARD} flex flex-col px-4 pt-[1.37px] pb-[12.33px] sm:px-[21.9px]`}>
                <div className="flex h-[42.5px] items-center">
                  <CardTitle
                    icon={<CircleIcon src="/images/user/icon-paper-write.svg" bg="bg-[#E7F2D5]" className="h-6 w-[23.9px]" />}
                    title="Ghi chú đơn hàng"
                    extra="(không bắt buộc)"
                  />
                </div>
                <label htmlFor="order-note" className="sr-only">
                  Ghi chú đơn hàng
                </label>
                <textarea
                  id="order-note"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Ví dụ: Gọi trước khi giao, giao giờ hành chính..."
                  maxLength={500}
                  rows={1}
                  disabled={placed !== null}
                  className={`${INPUT} block h-12 min-h-12 resize-y py-[14px]`}
                />
              </section>

              <section aria-label="Phương thức thanh toán" className={`${CARD} flex flex-col px-4 pt-[1.37px] pb-[15px] sm:px-[21.9px]`}>
                <div className="flex h-[47.95px] items-center">
                  <CardTitle
                    icon={<CircleIcon src="/images/user/icon-money.svg" bg="bg-[#ECF5DA]" className="h-[15.5px] w-[21.5px]" />}
                    title="Phương thức thanh toán"
                  />
                </div>
                <div
                  role="radiogroup"
                  aria-label="Phương thức thanh toán"
                  className={`flex min-h-[74px] items-center gap-3 rounded-[11px] border-[0.89px] px-4 py-2 md:py-0 sm:gap-[16.44px] sm:pr-[17.8px] sm:pl-[18.7px] ${
                    codEnabled ? 'border-[#388248] bg-[#F7F9E9]' : 'border-line bg-surface opacity-70'
                  }`}
                >
                  <span role="radio" aria-checked={codEnabled} aria-disabled={!codEnabled} className="shrink-0">
                    <img src="/images/user/icon-radio-checked.svg" alt="" className="size-6" />
                  </span>
                  <img src="/images/user/icon-box-orange.svg" alt="" className="size-9 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-base leading-5 font-bold text-ink">Thanh toán khi nhận hàng (COD)</p>
                    <p className="text-[13.3px] leading-[1.3] text-ink-secondary md:tracking-[-0.08px]">
                      {codEnabled
                        ? 'Bạn sẽ thanh toán trực tiếp cho nhân viên giao hàng khi nhận được đơn hàng.'
                        : 'Cửa hàng đang tạm ngưng nhận đơn thanh toán khi nhận hàng.'}
                    </p>
                  </div>
                  <img
                    src="/images/user/cod-illustration.webp"
                    alt=""
                    width={131}
                    height={70}
                    className="ml-auto hidden h-[69.9px] w-[117.8px] shrink-0 object-contain md:block"
                  />
                </div>
              </section>
            </div>

            <aside aria-label="Tóm tắt thanh toán" className={`${CARD} w-full px-[16.4px] pt-[4.1px] pb-[29.6px] xl:w-[434.2px] xl:shrink-0`}>
              <div className="flex h-[63.96px] items-center gap-4 border-b-[0.96px] border-[#E5E5DD] px-[6.85px]">
                <img src="/images/user/icon-view-list.svg" alt="" className="size-12" />
                <h2 className="text-[21.2px] leading-[1.2] font-bold text-primary">Tóm tắt thanh toán</h2>
              </div>
              <dl className="border-b-[0.96px] border-[#E5E5DD] pt-[11px] pb-[8.2px]">
                <div className="flex h-[38.4px] items-center justify-between px-[6.85px]">
                  <dt className="text-[17.8px] text-ink">Tạm tính</dt>
                  <dd className="text-[19.2px] text-ink">{view ? formatPrice(view.subtotal) : '—'}</dd>
                </div>
                <div className="flex h-[38.4px] items-center justify-between px-[6.85px]">
                  <dt className="flex items-center gap-2 text-[17.8px] text-ink">
                    Phí giao hàng
                    {view && (
                      <span
                        tabIndex={0}
                        title={`Miễn phí giao hàng cho đơn từ ${formatPrice(view.freeShippingThreshold)}`}
                        aria-label={`Miễn phí giao hàng cho đơn từ ${formatPrice(view.freeShippingThreshold)}`}
                        className="grid size-5 place-items-center rounded-full"
                      >
                        <img src="/images/user/icon-info-20.svg" alt="" className="size-5" />
                      </span>
                    )}
                  </dt>
                  <dd className="text-[19.2px] text-ink">
                    {view ? (view.shippingFee === 0 && view.subtotal > 0 ? 'Miễn phí' : formatPrice(view.shippingFee)) : '—'}
                  </dd>
                </div>
                <div className="flex h-[38.4px] items-center justify-between px-[6.85px]">
                  <dt className="text-[17.8px] text-primary">Giảm giá</dt>
                  <dd className="text-[19.2px] text-primary">
                    {view && view.discount > 0 ? `− ${formatPrice(view.discount)}` : formatPrice(0)}
                  </dd>
                </div>
              </dl>
              <div className="mt-[16.4px] flex min-h-[54.8px] items-center justify-between gap-3 rounded-[11px] bg-[#F2F7E2] px-[13.7px]">
                <span className="text-[19.9px] font-bold text-primary">Tổng thanh toán</span>
                <span className="text-[24px] font-bold text-[#A50302] sm:text-[28.8px]">{view ? formatPrice(view.total) : '—'}</span>
              </div>

              {(orderError || quoteFailed) && !placed && (
                <p role="alert" className="mt-4 flex items-center justify-between gap-3 rounded-lg bg-[#FDE3DC] px-3 py-2 text-sm leading-5 text-[#D44300]">
                  {orderError || 'Không tải được giá mới nhất. Vui lòng kiểm tra kết nối rồi thử lại.'}
                  {!orderError && (
                    <button type="button" onClick={retryQuote} className="shrink-0 font-semibold underline underline-offset-2">
                      Thử lại
                    </button>
                  )}
                </p>
              )}

              <button
                type="button"
                onClick={placeOrder}
                disabled={!canPlace}
                aria-busy={placing}
                className="mt-[28.8px] flex h-[63px] w-full items-center justify-center gap-[14px] rounded-[32.9px] bg-primary text-[22px] font-bold text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60 sm:text-[24.7px]"
              >
                <img src="/images/user/icon-truck-white.svg" alt="" className="size-8" />
                {placing ? 'Đang đặt hàng...' : placed ? 'Đã đặt hàng' : !isFresh && !isLoading ? 'Đang cập nhật giá...' : 'Đặt hàng'}
              </button>
              {hasProblem && !placed && (
                <p className="mt-3 text-center text-sm leading-5 text-[#D44300]">
                  Vui lòng điều chỉnh các món đang báo lỗi trước khi đặt hàng.
                </p>
              )}
              <p className="mt-[12.3px] flex min-h-[37px] items-center gap-[11px] pr-4 pl-[27.4px] text-[14.5px] leading-[1.2] text-ink-secondary">
                <img src="/images/user/icon-lock.svg" alt="" className="size-5 shrink-0" />
                Đơn hàng của bạn được bảo mật và chỉ dùng cho việc giao hàng.
              </p>
            </aside>
          </div>
        )}

        {placed && !dialogOpen && (
          <p role="status" className="mt-6 rounded-xl bg-success-soft px-4 py-3 text-base leading-6 text-primary">
            Đơn hàng <strong>#{placed.result.orderCode}</strong> đã được ghi nhận.{' '}
            <Link href={detailHref} className="font-semibold underline">
              Xem chi tiết đơn hàng
            </Link>{' '}
            hoặc{' '}
            <Link href="/products" className="font-semibold underline">
              tiếp tục mua sắm
            </Link>
            .
          </p>
        )}
      </div>

      {placed?.result.orderCode && dialogOpen && (
        <OrderSuccessDialog
          orderCode={placed.result.orderCode}
          phone={placed.result.receiverPhone ?? ''}
          detailHref={detailHref}
          onClose={() => setDialogOpen(false)}
        />
      )}
    </div>
  );
}
