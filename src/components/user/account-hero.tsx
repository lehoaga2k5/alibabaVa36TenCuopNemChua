/**
 * Banner đầu trang dùng chung cho Đơn hàng của tôi (648:8308), Chi tiết đơn hàng (649:8782),
 * Đánh giá sản phẩm (657:7379) và Chat (657:8537): tre, la bàn, cổng thành và mâm nem.
 * Ảnh nền chỉ là phần tranh trang trí (không chứa chữ); tiêu đề là chữ thật.
 */

import type { ReactNode } from 'react';

export function AccountHero({
  title,
  subtitle,
  variant = 'detail',
  subtitleClassName,
}: {
  title: string;
  subtitle?: ReactNode;
  /** 'orders': trang Đơn hàng của tôi (cao 245px, chữ 54px). 'detail': các trang còn lại (241px, chữ 53px). */
  variant?: 'orders' | 'detail';
  /** Ghi đè kiểu chữ phụ đề khi Figma của trang khác (VD trang Chat: Roboto 16.9px). */
  subtitleClassName?: string;
}) {
  const orders = variant === 'orders';
  return (
    <section
      className={`relative overflow-hidden bg-gradient-to-b from-[#FCEBD1] to-[#FCF3E4] ${
        orders ? 'md:h-[245px]' : 'md:h-[241px]'
      }`}
    >
      <img
        src="/images/user/account-hero.webp"
        alt=""
        width={1440}
        height={245}
        className="pointer-events-none absolute inset-0 size-full object-cover object-[30%_center] lg:object-center"
      />
      <div
        className={`relative mx-auto flex w-full max-w-[1440px] flex-col px-4 py-8 md:px-8 xl:pb-0 ${
          orders ? 'xl:pt-[44px] xl:pl-[161px]' : 'xl:pt-[37px] xl:pl-[148px]'
        }`}
      >
        <h1
          className={`text-[36px] leading-tight font-bold md:leading-[67px] ${
            orders ? 'text-[#104523] md:text-[54px]' : 'text-[#0A4A1A] md:text-[53px]'
          }`}
        >
          {title}
        </h1>
        {subtitle && (
          <p
            className={
              subtitleClassName ??
              `mt-2 text-base leading-[23px] ${
                orders ? 'text-[#172025] md:mt-[7px] md:text-[19px]' : 'text-[#333] md:mt-0 md:text-[18.25px]'
              }`
            }
          >
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
