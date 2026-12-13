'use client';

/**
 * Giỏ hàng nổi — Figma Node 503:2736
 * https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=503-2736
 */

import Link from 'next/link';
import { useEffect } from 'react';
import { useCart } from './cart-provider';
import { formatPrice } from './format';
import { QuantityStepper } from './quantity-stepper';

export function CartDrawer() {
  const { isOpen, closeCart, snapshot, isSyncing, syncFailed, retrySync, lines, setQuantity, removeItem } = useCart();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => event.key === 'Escape' && closeCart();
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  const items = snapshot?.items ?? [];
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const threshold = snapshot?.freeShippingThreshold ?? 0;
  const shippingFee = subtotal <= 0 || subtotal >= threshold ? 0 : snapshot?.defaultShippingFee ?? 0;
  const missingForFreeShip = Math.max(threshold - subtotal, 0);
  const progress = threshold > 0 ? Math.min(subtotal / threshold, 1) : 1;
  const hasProblem = items.some((item) => item.problem);
  const isLoading = lines.length > 0 && !syncFailed && (snapshot === null || (items.length === 0 && isSyncing));
  const loadFailed = lines.length > 0 && syncFailed && items.length === 0;

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Giỏ hàng">
      <button
        type="button"
        aria-label="Đóng giỏ hàng"
        className="absolute inset-0 bg-black/30 cursor-default"
        onClick={closeCart}
      />

      <div className="absolute right-2 sm:right-6 xl:right-10 top-[88px] w-[calc(100%-16px)] max-w-[518px] max-h-[calc(100vh-104px)] flex flex-col bg-white rounded-[22px] drop-shadow-[0_12px_12px_rgba(66,51,33,0.14)]">
        <div className="flex items-center justify-between gap-3 pl-7 pr-7 pt-3 h-[55px] shrink-0">
          <div className="flex items-center gap-3">
            <img src="/images/user/icon-cart-outline.svg" alt="" className="size-9" />
            <h2 className="text-[23px] leading-[28px] font-bold text-ink">
              Giỏ hàng của bạn ({totalQuantity})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Đóng giỏ hàng"
            className="size-[26px] rounded-full hover:bg-surface focus-visible:outline-2 focus-visible:outline-primary"
          >
            <img src="/images/user/icon-close.svg" alt="" className="size-[26px]" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="px-6 pt-6 pb-8 text-center" aria-live="polite">
            <p className="text-[16px] leading-6 text-ink-secondary">
              {loadFailed
                ? 'Không tải được giỏ hàng. Vui lòng kiểm tra kết nối rồi thử lại.'
                : isLoading
                  ? 'Đang tải giỏ hàng...'
                  : 'Giỏ hàng của bạn đang trống.'}
            </p>
            {loadFailed && (
              <button
                type="button"
                onClick={retrySync}
                className="inline-flex mt-5 h-12 items-center justify-center px-8 rounded-full bg-primary text-white font-bold hover:bg-primary-hover"
              >
                Thử lại
              </button>
            )}
            {!isLoading && !loadFailed && (
              <Link
                href="/products"
                onClick={closeCart}
                className="inline-flex mt-5 h-12 items-center justify-center px-8 rounded-full bg-primary text-white font-bold hover:bg-primary-hover"
              >
                Xem sản phẩm
              </Link>
            )}
          </div>
        ) : (
          <>
            <div className="px-[22px] pt-3 shrink-0">
              <div className="bg-[#F1F2DF] border border-[#E8EAD7] rounded-[15px] px-[18px] pt-3 pb-3">
                <div className="flex items-center gap-3">
                  <img src="/images/user/icon-truck.svg" alt="" className="w-[27px] h-[25px]" />
                  <p className="text-[14px] leading-[17px] font-bold text-primary">
                    {missingForFreeShip > 0
                      ? `Mua thêm ${formatPrice(missingForFreeShip)} để được miễn phí vận chuyển`
                      : 'Đơn hàng của bạn được miễn phí vận chuyển'}
                  </p>
                </div>
                <div className="flex items-center gap-4 mt-2">
                  <div className="h-[13px] flex-1 rounded-[7px] bg-[#CFDFB8] overflow-hidden">
                    <div
                      className="h-full rounded-[7px] bg-primary-focus"
                      style={{ width: `${progress * 100}%` }}
                    />
                  </div>
                  <p className="text-[12.8px] leading-[15.5px] text-primary text-right w-[126px]">
                    {formatPrice(subtotal)} / {formatPrice(threshold)}
                  </p>
                </div>
              </div>
            </div>

            {syncFailed && (
              <p role="status" className="mx-[22px] mt-3 flex items-center justify-between gap-3 rounded-lg bg-[#FDE3DC] px-3 py-2 text-sm leading-5 text-[#A3330A]">
                Chưa cập nhật được giá mới nhất.
                <button type="button" onClick={retrySync} className="shrink-0 font-semibold underline underline-offset-2">
                  Thử lại
                </button>
              </p>
            )}
            <ul className="mx-[22px] mt-3 overflow-y-auto min-h-0 pr-2 [scrollbar-color:#BAB9B1_#F1EEE6]">
              {items.map((item) => (
                <li
                  key={item.key}
                  className="flex items-center justify-between gap-3 py-[6px] border-b border-line min-h-[88px]"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-[88px] h-[75px] rounded-[13.5px] object-cover shrink-0 bg-surface"
                    />
                    <div className="min-w-0">
                      <Link
                        href={item.href}
                        onClick={closeCart}
                        className="block text-[16px] leading-[19px] font-bold text-ink truncate hover:text-primary"
                      >
                        {item.name}
                      </Link>
                      <p className="flex items-center gap-1.5 mt-1 text-[12.4px] leading-[15.5px] text-ink">
                        <img src="/images/user/icon-package.svg" alt="" className="size-[14.5px]" />
                        <span className="truncate">{item.note}</span>
                      </p>
                      {item.problem ? (
                        <p className="mt-1 text-[13px] leading-4 font-semibold text-danger">
                          {item.problem}
                        </p>
                      ) : (
                        <p className="mt-1 text-[19.4px] leading-[23px] font-bold text-danger-dark">
                          {formatPrice(item.unitPrice)}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-[15px] shrink-0">
                    <QuantityStepper
                      value={item.quantity}
                      max={Math.max(item.maxQuantity, 1)}
                      onChange={(q) => setQuantity(item.kind, item.id, q)}
                      label={item.name}
                    />
                    <button
                      type="button"
                      onClick={() => removeItem(item.kind, item.id)}
                      aria-label={`Xóa ${item.name} khỏi giỏ hàng`}
                      className="size-[23px] rounded hover:opacity-70"
                    >
                      <img src="/images/user/icon-trash.svg" alt="" className="size-[23px]" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mx-6 mt-2 h-px bg-[#E8E7D5] shrink-0" />

            <div className="px-6 pt-3 shrink-0">
              <div className="flex items-center justify-between px-1.5 h-9">
                <span className="text-[16.5px] leading-5 text-ink">Tạm tính</span>
                <span className="text-[19.4px] leading-[23px] font-bold text-ink">
                  {formatPrice(subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between px-1.5 h-[30px]">
                <span
                  className="flex items-center gap-1 text-[15.8px] leading-5 text-ink"
                  title={`Miễn phí vận chuyển cho đơn từ ${formatPrice(threshold)}`}
                >
                  Phí vận chuyển
                  <img src="/images/user/icon-info.svg" alt="" className="size-[18px]" />
                </span>
                <span className="text-[16.5px] leading-5 text-ink">{formatPrice(shippingFee)}</span>
              </div>
              <div className="mt-3 flex items-center justify-between h-[53px] px-[14.5px] rounded-[14.5px] bg-[#EAEDD6]">
                <span className="text-[20.3px] leading-[25px] font-bold text-primary">
                  Tổng thanh toán
                </span>
                <span className="text-[23.2px] leading-[28px] font-bold text-danger-dark">
                  {formatPrice(subtotal + shippingFee)}
                </span>
              </div>
            </div>

            <div className="px-6 pt-5 pb-6 shrink-0">
              {hasProblem && (
                <p className="mb-2 text-[13px] text-danger font-medium">
                  Vui lòng điều chỉnh các món đang báo lỗi trước khi thanh toán.
                </p>
              )}
              {hasProblem || isSyncing ? (
                <button
                  type="button"
                  disabled
                  className="w-full flex h-[53px] items-center justify-center gap-[3px] rounded-[27px] bg-primary text-white text-[18px] font-bold opacity-50 cursor-not-allowed"
                >
                  {isSyncing && !hasProblem ? 'Đang cập nhật giá...' : `Thanh toán (${totalQuantity} sản phẩm)`}
                </button>
              ) : (
                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="flex h-[53px] items-center justify-center gap-[3px] rounded-[27px] bg-primary text-white text-[18px] font-bold hover:bg-primary-hover"
                >
                  Thanh toán ({totalQuantity} sản phẩm)
                  <img src="/images/user/icon-arrow-right-white-2.svg" alt="" className="size-[25px]" />
                </Link>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
