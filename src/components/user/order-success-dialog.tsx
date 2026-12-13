'use client';

/**
 * Popup "Đặt hàng thành công" (Figma 575:3942).
 * Chỉ hiện sau khi server đã lưu đơn vào database và trả về mã đơn thật.
 * Dùng thẻ <dialog> có sẵn của trình duyệt: tự giữ focus trong popup và đóng bằng phím Esc.
 */

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { LinkPendingLabel } from './link-pending';

export function OrderSuccessDialog({
  orderCode,
  phone,
  detailHref,
  onClose,
}: {
  orderCode: string;
  phone: string;
  detailHref: string;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="order-success-title"
      className="m-auto w-[calc(100%-32px)] max-w-[782px] overflow-visible rounded-3xl bg-transparent p-0 backdrop:bg-black/45"
    >
      <div className="relative flex max-h-[calc(100dvh-32px)] flex-col items-center gap-6 overflow-y-auto rounded-3xl bg-[#FDF8F4] px-4 py-10 sm:gap-8 sm:px-6 sm:py-12">
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Đóng"
          className="absolute top-[22px] right-[17px] grid size-[26px] place-items-center rounded-full hover:bg-black/5"
        >
          <img src="/images/user/icon-close-26.svg" alt="" className="size-[25.8px]" />
        </button>

        <div className="flex flex-col items-center gap-1">
          <img
            src="/images/user/order-success.webp"
            alt="Hộp quà Nem Chua 36 kèm dấu tích xanh"
            width={340}
            height={246}
            className="h-auto w-[240px] sm:w-[340px]"
          />
          <div>
            <h2
              id="order-success-title"
              className="text-center text-[28px] leading-9 font-bold text-[#203D28] sm:text-4xl sm:leading-[44px]"
            >
              Đặt hàng thành công!
            </h2>
            <p className="text-center text-base leading-6 text-[#30332A]">
              Cảm ơn bạn đã tin tưởng và lựa chọn Nem Chua 36.
              <br className="hidden sm:block" /> Đơn hàng của bạn đã được ghi nhận và sẽ được giao sớm nhất.
            </p>
          </div>
        </div>

        <div className="flex w-full items-center gap-4 rounded-[22px] bg-[#F5F5E7] px-5 py-4 sm:min-h-[100.75px] sm:gap-6 sm:pr-6 sm:pl-9">
          <img src="/images/user/icon-truck-48.svg" alt="" className="size-10 shrink-0 sm:size-12" />
          <div className="min-w-0">
            <p className="flex flex-wrap items-baseline gap-x-2 leading-[27px]">
              <span className="text-[19.9px] font-bold text-[#203D28]">Mã đơn hàng:</span>
              <span className="text-[22.1px] font-bold text-[#24592A]">#{orderCode}</span>
            </p>
            <p className="mt-1 text-[16.2px] leading-[19.7px] text-[#3E4036]">
              Chúng tôi sẽ liên hệ qua số điện thoại {phone} để xác nhận đơn hàng.
            </p>
          </div>
        </div>

        <div className="flex w-full flex-col items-center gap-3 sm:w-auto sm:flex-row sm:gap-1">
          <Link
            href="/products"
            className="flex h-[54px] w-full items-center justify-center rounded-[27px] border-[2.46px] border-[#67856C] text-[18.9px] font-bold text-[#24592A] hover:bg-[#24592A]/5 sm:w-[295px]"
          >
            Tiếp tục mua sắm
          </Link>
          <Link
            href={detailHref}
            className="flex h-[54px] w-full items-center justify-center gap-[7.4px] rounded-[27px] bg-[#24592A] text-[18.9px] font-bold text-white hover:bg-primary-hover sm:w-[295px]"
          >
            <LinkPendingLabel>
              Xem chi tiết đơn hàng
              <img src="/images/user/icon-arrow-right-27.svg" alt="" className="size-[27px]" />
            </LinkPendingLabel>
          </Link>
        </div>
      </div>
    </dialog>
  );
}
