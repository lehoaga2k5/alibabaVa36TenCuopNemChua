'use client';

/** Popup "Gửi đánh giá thành công!" — Figma 657:8828. */

import Link from 'next/link';
import { useEffect, useRef } from 'react';

export function ReviewSuccessDialog({ orderHref, onClose }: { orderHref: string; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="review-success-title"
      className="m-auto w-[calc(100%-32px)] max-w-[467px] bg-transparent p-0 backdrop:bg-black/70"
    >
      <div className="relative flex flex-col items-center overflow-hidden rounded-[20px] border-[1.5px] border-white bg-[#FDF6EE] px-4 pt-[53px] pb-[46px] shadow-[0px_2px_6px_0px_#7A56340F,0px_14px_32px_0px_#7A563421]">
        <img src="/images/user/rvd-bamboo.webp" alt="" className="pointer-events-none absolute top-[-1.5px] left-[-1.5px] h-24 w-[136px]" />
        <img
          src="/images/user/rvd-landscape.webp"
          alt=""
          className="pointer-events-none absolute top-[18.5px] left-[178.5px] hidden h-[58px] w-[238px] sm:block"
        />
        <img
          src="/images/user/rvd-landscape-right.webp"
          alt=""
          className="pointer-events-none absolute top-[41.5px] left-[416.5px] hidden h-[35px] w-12 sm:block"
        />
        <img src="/images/user/rvd-wave-light.svg" alt="" className="pointer-events-none absolute bottom-[-1.5px] left-[-1.5px] h-6 w-[calc(100%+3px)]" />
        <img
          src="/images/user/rvd-wave-dark.svg"
          alt=""
          className="pointer-events-none absolute bottom-[-1.5px] left-[-1.5px] h-[12.4px] w-[calc(100%+3px)]"
        />
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Đóng"
          className="absolute top-[9.5px] right-[12px] grid size-[29px] place-items-center rounded-full border border-[#E6E0D2] bg-[#FFFAF2] drop-shadow-[0px_2px_3px_#6B4A2A1F] hover:bg-white"
        >
          <img src="/images/user/rvd-close.svg" alt="" className="size-[22px]" />
        </button>

        <div className="relative flex items-center gap-1">
          <img src="/images/user/rvd-spark-left.webp" alt="" className="h-8 w-[34px]" />
          <img src="/images/user/rvd-badge-check.svg" alt="" className="size-[85px]" />
          <img src="/images/user/rvd-spark-right.webp" alt="" className="h-8 w-[34px]" />
        </div>
        <h2
          id="review-success-title"
          className="relative mt-[2px] text-center text-[22px] leading-[27px] font-bold text-[#0B4A13] sm:h-[36.2px] sm:text-[25.7px]"
        >
          Gửi đánh giá thành công!
        </h2>
        <p className="relative max-w-[378px] text-center text-[14.2px] leading-[21px] text-[#1F1F1F] sm:h-[62.7px]">
          Cảm ơn bạn đã chia sẻ trải nghiệm cùng Nem Chua 36.
          <br />
          Đánh giá của bạn đã được ghi nhận.
        </p>
        <div className="relative flex w-full justify-center gap-2">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="h-[33px] w-[167px] rounded-full bg-gradient-to-b from-[#217C22] to-[#115D13] text-base leading-[21px] font-bold text-white drop-shadow-[0px_4px_4px_#0F4F1047] hover:from-[#259026] hover:to-[#136A15]"
          >
            Đóng
          </button>
          <Link
            href={orderHref}
            className="flex h-[33px] w-[167px] items-center justify-center rounded-full border border-primary text-base leading-[21px] font-bold text-primary hover:bg-primary/5"
          >
            Xem đơn hàng
          </Link>
        </div>
      </div>
    </dialog>
  );
}
