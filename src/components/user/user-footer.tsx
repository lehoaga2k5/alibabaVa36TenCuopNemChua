/**
 * Footer Storefront — Figma "Footer · Nem Chua 36" (619:4398)
 * Nội dung liên hệ đọc từ khối CMS `footer` do ADMIN quản lý.
 */

import { getHomeBlocks } from '@/actions/user/site-content';
import { NewsletterForm } from './newsletter-form';
import { beVietnamBoldItalic } from './user-fonts';

const BADGES = [
  { icon: '/images/user/badge-fresh.svg', lines: ['Nguyên liệu', 'tươi ngon'], size: 'size-[27px]' },
  { icon: '/images/user/badge-traditional.svg', lines: ['Chuẩn vị', 'truyền thống'], size: 'w-[27.5px] h-[33px]' },
  { icon: '/images/user/badge-delivery.svg', lines: ['Giao hàng', 'toàn quốc'], size: 'w-[28.5px] h-[21px]' },
];

export async function UserFooter() {
  const { footer } = await getHomeBlocks();

  const contacts = [
    { icon: '/images/user/icon-location.svg', text: footer.address },
    { icon: '/images/user/icon-phone.svg', text: footer.phone, href: `tel:${footer.phone.replace(/\s/g, '')}` },
    { icon: '/images/user/icon-mail.svg', text: footer.email, href: `mailto:${footer.email}` },
    { icon: '/images/user/icon-clock.svg', text: footer.hours },
  ];

  return (
    <footer
      id="ve-chung-toi"
      className="relative scroll-mt-24 overflow-hidden bg-[#FDF7ED] shadow-[4px_0_67px_rgba(0,0,0,0.05)]"
    >
      <div className="mx-auto max-w-[1440px] px-4 md:px-8 xl:px-16 pt-[54px] pb-[120px] flex flex-col lg:flex-row items-center lg:items-center justify-between gap-10">
        <div className="w-full max-w-[410px] p-[10px] flex flex-col items-center gap-[13px]">
          <p className={`${beVietnamBoldItalic.className} text-[40.7px] leading-[60px] text-primary text-center`}>
            Nem Chua 36
          </p>
          <div className="flex items-center gap-1.5">
            <span className="w-[26px] h-0.5 bg-secondary" />
            <span className="text-[15px] leading-5 font-bold tracking-[2px] text-secondary">
              ĐẶC SẢN THANH HÓA
            </span>
            <span className="w-6 h-0.5 bg-secondary" />
          </div>
          <p className="text-lg leading-[25px] text-ink text-center max-w-[370px]">
            Nem chua truyền thống, lên men tự nhiên, giữ trọn hương vị đặc sản xứ Thanh.
          </p>
          <div className="flex items-center gap-4">
            {BADGES.map((badge, index) => (
              <div key={badge.icon} className="flex items-center gap-4">
                {index > 0 && <span className="w-px h-[69px] bg-[#D9D4C2]" />}
                <div className="w-[108px] flex flex-col items-center gap-0.5">
                  <span className="grid place-items-center size-14 rounded-full bg-[#EFF3D9]">
                    <img src={badge.icon} alt="" className={badge.size} />
                  </span>
                  <span className="text-[17px] leading-[21px] text-ink text-center">
                    {badge.lines[0]}
                    <br />
                    {badge.lines[1]}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <span className="hidden lg:block w-px h-[226px] bg-[#D9D4C2]" />

        <div className="w-full max-w-[296px] flex flex-col gap-4">
          <p className="text-[26px] leading-[32.5px] font-bold text-primary">Liên hệ</p>
          {contacts.map((item) => (
            <div key={item.icon} className="flex items-center gap-3">
              <img src={item.icon} alt="" className="size-6 shrink-0" />
              {item.href ? (
                <a href={item.href} className="text-[17px] leading-[23px] text-ink hover:text-primary">
                  {item.text}
                </a>
              ) : (
                <span className="text-[17px] leading-[23px] text-ink">{item.text}</span>
              )}
            </div>
          ))}
        </div>

        <span className="hidden lg:block w-px h-[226px] bg-[#D9D4C2]" />

        <div className="w-full max-w-[395px] px-3">
          <p className="text-[25px] leading-[31px] font-bold text-primary">Đăng ký nhận ưu đãi</p>
          <p className="mt-3 text-lg leading-[23px] text-ink">
            Nhận thông tin khuyến mãi và ưu đãi đặc biệt từ Nem Chua 36.
          </p>
          <NewsletterForm />
          <div className="mt-7 flex items-center gap-4">
            <p className="text-[23px] leading-[29px] font-bold text-primary">Kết nối với chúng tôi</p>
            <img src="/images/user/icon-facebook.svg" alt="Facebook" className="w-[38px] h-9" />
          </div>
        </div>
      </div>

      <img
        src="/images/user/footer-wave.svg"
        alt=""
        className="absolute bottom-0 left-0 w-full h-[90px]"
        aria-hidden
      />
      <div className="absolute bottom-0 left-0 right-0 h-12">
        <div className="mx-auto max-w-[1440px] h-full px-4 md:px-8 xl:px-[74px] flex items-center justify-between gap-4 text-[#F4F2E7] text-sm md:text-base leading-5">
          <p>© 2026 Nem Chua 36. Tất cả quyền được bảo lưu.</p>
          <div className="flex items-center gap-4">
            <span>Điều khoản sử dụng</span>
            <span className="w-px h-[17px] bg-[#E1DDC9]" />
            <span>Chính sách bảo mật</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
