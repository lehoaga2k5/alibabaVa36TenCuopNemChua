/**
 * Liên hệ — Figma 522:3533.
 * Số điện thoại, địa chỉ, giờ làm việc đọc từ khối CMS "footer" do ADMIN quản lý (giống footer cuối trang),
 * nên khi ADMIN đổi thông tin thì trang này đổi theo.
 */
import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { getHomeBlocks } from '@/actions/user/site-content';

export const metadata: Metadata = { title: 'Liên hệ — Nem Chua 36' };

/**
 * Trang Facebook theo Figma. CMS chưa có ô nhập link Facebook nên tạm để ở đây
 * (đã ghi trong docs/USER_DEVELOPMENT_STATUS.md để chủ shop / ADMIN xác nhận link thật).
 */
const FACEBOOK_URL = 'https://facebook.com/nemchua36';
const FACEBOOK_LABEL = 'facebook.com/nemchua36';

/** "08:00 – 21:00 (Hằng ngày)" → { days: "Thứ 2 – Chủ nhật", time: "08:00 – 21:00" } */
function splitHours(hours: string) {
  const time = hours.match(/\d{1,2}:\d{2}\s*[–-]\s*\d{1,2}:\d{2}/)?.[0] ?? hours;
  const note = hours.match(/\(([^)]+)\)/)?.[1]?.trim();
  const days = !note || /^(hằng|hàng) ngày$/i.test(note) ? 'Thứ 2 – Chủ nhật' : note;
  return { days, time };
}

const CARD =
  'flex h-[105px] items-center rounded-[22.5px] border-[0.94px] border-white pr-4 pl-4 drop-shadow-[0px_3.75px_6.56px_#4F402B14] transition-colors hover:bg-[#F7F9ED] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus md:pr-[28.1px] md:pl-[24.4px]';

function ChannelCard({
  href,
  external,
  icon,
  title,
  text,
  className,
}: {
  href: string;
  external?: boolean;
  icon: ReactNode;
  title: string;
  text: ReactNode;
  className: string;
}) {
  const body = (
    <>
      {icon}
      <span className="flex min-w-0 flex-1 flex-col gap-[2.8px]">
        <span className="text-xl leading-[28px] font-bold text-primary md:text-[22.5px]">{title}</span>
        {text}
      </span>
      <img src="/images/user/contact-arrow.svg" alt="" className="size-[24.4px] shrink-0" />
    </>
  );
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={`${CARD} ${className}`}>
        {body}
      </a>
    );
  }
  return href.startsWith('/') ? (
    <Link href={href} className={`${CARD} ${className}`}>
      {body}
    </Link>
  ) : (
    <a href={href} className={`${CARD} ${className}`}>
      {body}
    </a>
  );
}

export default async function UserContactPage() {
  const { footer } = await getHomeBlocks();
  const telHref = `tel:${footer.phone.replace(/[^\d+]/g, '')}`;
  const { days, time } = splitHours(footer.hours);

  return (
    <div className="relative overflow-hidden bg-[#FFF9F1]">
      <img
        src="/images/user/contact-drum.webp"
        alt=""
        className="pointer-events-none absolute bottom-0 left-0 hidden h-[167.8px] w-[187.5px] md:block"
      />
      <img
        src="/images/user/contact-mountains.webp"
        alt=""
        className="pointer-events-none absolute right-0 bottom-0 h-[129.4px] w-[1046.25px] max-w-[73%] object-cover object-left"
      />

      <div className="relative mx-auto w-full max-w-[1440px] px-4 pt-10 pb-28 md:px-8 xl:h-[864px] xl:px-0 xl:pt-0 xl:pb-0">
        <img
          src="/images/user/contact-food.webp"
          alt="Mâm nem chua Thanh Hóa trên lá chuối"
          className="pointer-events-none mx-auto mb-6 w-full max-w-[320px] lg:absolute lg:top-[-4px] lg:right-8 lg:mb-0 lg:h-[225px] lg:w-[300px] lg:max-w-none xl:right-[150.9px] xl:h-[298.1px] xl:w-[397.5px]"
        />

        <h1 className="text-[34px] leading-tight font-bold text-primary md:text-[48px] md:leading-[56px] lg:pt-16 xl:box-content xl:h-[73.1px] xl:pt-[77.4px] xl:pl-[121.9px]">
          Liên hệ với Nem Chua 36
        </h1>
        <p className="mt-4 max-w-[572px] text-lg leading-[30px] text-[#535955] md:text-[22.5px] xl:mt-[39.4px] xl:ml-[123.75px]">
          Chúng tôi luôn sẵn sàng lắng nghe và hỗ trợ bạn.
          <br />
          Hãy liên hệ với chúng tôi qua các kênh dưới đây nhé!
        </p>

        <div className="mt-8 flex flex-col gap-6 lg:mt-16 xl:mt-[62.8px] xl:flex-row xl:items-start xl:gap-[44px] xl:pr-[63.75px] xl:pl-[74px]">
          <div className="flex min-w-0 flex-col xl:max-w-[639.4px] xl:flex-1 xl:pt-[6.56px]">
            <ChannelCard
              href={FACEBOOK_URL}
              external
              className="gap-4 bg-[#F7F9ED] md:gap-[22.5px]"
              icon={<img src="/images/user/contact-facebook-69.svg" alt="" className="size-14 shrink-0 md:size-[69.4px]" />}
              title="Nhắn tin qua Facebook"
              text={
                <span className="text-sm leading-5 text-[#565B57] md:text-[16.9px] md:leading-[21.6px]">
                  Phản hồi nhanh, hỗ trợ đặt hàng và tư vấn sản phẩm.
                </span>
              }
            />
            <ChannelCard
              href="/chat"
              className="mt-[26.25px] gap-4 bg-[#FFFEFB] md:gap-[22.5px]"
              icon={<img src="/images/user/contact-chat-69.svg" alt="" className="size-14 shrink-0 md:size-[69.4px]" />}
              title="Chat trực tuyến"
              text={
                <span className="text-sm leading-5 text-[#565B57] md:text-[16.9px] md:leading-[21.6px]">
                  Trao đổi nhanh với chúng tôi ngay trên website.
                </span>
              }
            />
            <ChannelCard
              href={telHref}
              className="mt-[22.5px] gap-4 bg-[#FFFEFB] md:gap-[22.5px]"
              icon={<img src="/images/user/contact-phone-64.svg" alt="" className="size-14 shrink-0 rotate-90 md:size-16" />}
              title="Gọi điện thoại"
              text={<span className="text-lg leading-[21.6px] text-[#565B57] md:text-[20.6px]">{footer.phone}</span>}
            />
          </div>

          <section className="flex flex-col rounded-[26.25px] border-[0.94px] border-white bg-[#FFFEFA] px-5 pt-6 pb-6 drop-shadow-[0px_4.7px_8.4px_#4F402B0D] md:pt-[28.1px] md:pr-[42.2px] md:pb-[26.25px] md:pl-[43.1px] xl:min-h-[375.9px] xl:w-[618.75px] xl:shrink-0">
            <h2 className="text-[22px] leading-[31.9px] font-bold text-primary md:h-[33.75px] md:text-[25.3px]">
              Thông tin liên hệ
            </h2>
            <ul className="mt-[16.9px] flex flex-col text-ink">
              <li className="flex min-h-[28.1px] items-center gap-4 md:gap-[23.4px]">
                <img src="/images/user/contact-phone-24.svg" alt="" className="size-6 shrink-0" />
                <a href={telHref} className="text-lg leading-[26.25px] hover:text-primary md:text-[20.6px]">
                  {footer.phone}
                </a>
              </li>
              <li className="mt-[15px] flex min-h-[30px] items-center gap-4 md:gap-[23.4px]">
                <img src="/images/user/contact-facebook-24.svg" alt="" className="size-6 shrink-0" />
                <a
                  href={FACEBOOK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-lg leading-[26.25px] break-all hover:text-primary md:text-[20.6px]"
                >
                  {FACEBOOK_LABEL}
                </a>
              </li>
              <li className="mt-[11.25px] flex min-h-[61.9px] items-center gap-4 py-[6px] md:gap-[23.4px]">
                <span className="grid size-6 shrink-0 place-items-center">
                  <img src="/images/user/contact-pin.svg" alt="" className="h-[19.2px] w-4" />
                </span>
                <span className="flex flex-col gap-[1.9px]">
                  <span className="text-lg leading-[25.3px] md:text-[20.6px]">{footer.address}</span>
                  <span className="text-sm leading-[21.6px] text-[#5E625F] md:text-[16.9px]">
                    (Chỉ phục vụ giao hàng, không bán trực tiếp tại cửa hàng)
                  </span>
                </span>
              </li>
            </ul>
            <span aria-hidden className="mt-[15.9px] h-[0.94px] w-full bg-[#D9DAD3]" />
            <h2 className="mt-[21.6px] flex h-[33.75px] items-center gap-4 text-[22px] leading-[31.9px] font-bold text-primary md:gap-[23.4px] md:text-[25.3px]">
              <span className="grid size-8 shrink-0 place-items-center">
                <img src="/images/user/contact-clock.svg" alt="" className="size-[25.5px]" />
              </span>
              Thời gian hỗ trợ
            </h2>
            <p className="mt-[11.25px] flex min-h-[33.75px] flex-wrap items-center gap-x-4 gap-y-1 md:gap-x-[23.4px]">
              <span className="grid size-8 shrink-0 place-items-center">
                <img src="/images/user/contact-calendar.svg" alt="" className="h-[26.8px] w-[25.5px]" />
              </span>
              <span className="text-[15px] leading-[22.5px] text-ink md:w-[176.25px]">{days}</span>
              <span aria-hidden className="hidden h-[31.9px] w-[0.94px] bg-[#D3D6D0] md:block" />
              <span className="text-xl leading-7 font-semibold text-[#393939]">{time}</span>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
