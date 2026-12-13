/**
 * 👤 THÀNH VIÊN B — MÀN HÌNH TRANG CHỦ KHÁCH HÀNG
 * Figma Node ID: 140:37 (TRANG CHỦ_GUEST)
 * Link: https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=140-37
 *
 * 6 khối nội dung bật/tắt và đổi chữ theo CMS của ADMIN (site_configs.cms_home_blocks).
 */

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { CSSProperties } from 'react';
import {
  findUsableVoucher,
  getActiveCombos,
  getActiveProducts,
  getHomeTestimonials,
} from '@/actions/user/catalog';
import { getHomeBlocks } from '@/actions/user/site-content';
import { Avatar } from '@/components/user/avatar';
import { ComboCard } from '@/components/user/combo-card';
import { CONTAINER } from '@/components/user/format';
import { ProductCard } from '@/components/user/product-card';
import { VoucherHighlight } from '@/components/user/voucher-highlight';

export const dynamic = 'force-dynamic';

export default async function UserHomePage() {
  const [blocks, activeProducts, comboList, testimonials] = await Promise.all([
    getHomeBlocks(),
    getActiveProducts(),
    getActiveCombos(),
    getHomeTestimonials(),
  ]);
  const voucher = await findUsableVoucher(blocks.combos.voucherHighlight);
  const bestSellers = activeProducts.filter((p) => p.isBestSeller).slice(0, 4);
  const specialties = activeProducts.filter((p) => p.isSpecialty).slice(0, 4);
  // Dải chạy ngang cần ít nhất 4 thẻ cho mỗi vòng để lấp kín màn hình: thiếu thì lặp lại.
  const testimonialLoop =
    testimonials.length === 0
      ? []
      : Array.from({ length: Math.max(4, testimonials.length) }, (_, i) => testimonials[i % testimonials.length]);
  const { banner } = blocks;

  return (
    <div className="pb-[158px]">
      {banner.enabled && (
        <section className="relative h-[480px] overflow-hidden bg-[#F3EBDC]">
          <img
            src="/images/user/hero-banner.webp"
            alt="Mâm nem chua gói lá chuối bên cổng thành nhà Hồ, xứ Thanh"
            className="absolute inset-0 size-full object-cover object-right"
          />
          <img
            src="/images/user/hero-trongdong.webp"
            alt=""
            className="absolute left-0 top-[233px] size-[248px] pointer-events-none"
            aria-hidden
          />
          <div className={`${CONTAINER} relative h-full`}>
            <div className="pt-[50px] xl:pl-28 max-w-[540px] flex flex-col gap-9">
              <div className="flex flex-col gap-6">
                <span className="relative self-start ml-[18px] rounded-[40px] bg-secondary-soft pl-10 pr-4 py-2.5 text-lg leading-6 font-semibold text-ink">
                  <span className="absolute -left-[18px] -top-[3px] h-[50px] rounded-[37px] bg-surface p-3 grid place-items-center">
                    <img src="/images/user/icon-leaf-badge.svg" alt="" className="w-[26.6px] h-[29.3px]" />
                  </span>
                  {banner.badge}
                </span>
                <div className="flex flex-col items-start gap-4">
                  <h1 className="text-5xl md:text-[74px] leading-[56px] font-bold text-primary whitespace-nowrap">
                    {banner.title}
                  </h1>
                  {banner.subtitle === 'Hương vị xứ Thanh' ? (
                    <img
                      src="/images/user/hero-script.svg"
                      alt={banner.subtitle}
                      className="w-[424px] max-w-full h-[83.5px] ml-8"
                    />
                  ) : (
                    <p className="ml-8 text-4xl italic font-semibold text-secondary">{banner.subtitle}</p>
                  )}
                </div>
                <p className="max-w-[323px] text-base leading-6 font-medium text-ink-secondary">
                  {banner.description}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/products"
                  className="h-12 w-[205px] rounded-3xl border border-primary flex items-center justify-center text-base font-semibold tracking-[0.08px] text-primary hover:bg-primary/5"
                >
                  {banner.secondaryCta}
                </Link>
                <Link
                  href="/products"
                  className="h-12 w-[176px] rounded-3xl bg-primary px-6 flex items-center justify-between text-lg font-semibold text-white hover:bg-primary-hover"
                >
                  {banner.primaryCta}
                  <img src="/images/user/icon-arrow-right-white.svg" alt="" className="size-5" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {blocks.bestSellers.enabled && bestSellers.length > 0 && (
        <section className={`${CONTAINER} mt-[72px] flex flex-col items-center gap-8`}>
          <div className="text-center">
            <h2 className="text-[28px] md:text-4xl leading-[44px] font-bold text-ink">
              {blocks.bestSellers.title}
            </h2>
            <p className="mt-1 text-base leading-6 text-muted">{blocks.bestSellers.subtitle}</p>
          </div>
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bestSellers.map((product) => (
              <ProductCard key={product.id} product={product} variant="rating" />
            ))}
          </div>
        </section>
      )}

      {blocks.combos.enabled && comboList.length > 0 && (
        <section id="tin-tuc" className={`${CONTAINER} mt-[72px] scroll-mt-28`}>
          <div className="relative rounded-[32px] bg-[#FBF2E4] flex flex-col lg:flex-row lg:items-center gap-6 lg:gap-0 overflow-hidden">
            <div className="relative w-full lg:w-[362px] h-[280px] shrink-0">
              <img
                src="/images/user/combo-panel.webp"
                alt={blocks.combos.title}
                className="absolute inset-0 size-full object-cover object-left"
              />
              <Link
                href="/combos"
                className="absolute left-[27px] top-[200px] h-12 w-[224px] rounded-3xl bg-white flex items-center justify-center gap-2 text-base font-semibold text-secondary hover:bg-cream"
              >
                Xem tất cả combo
                <ArrowRight className="size-5" />
              </Link>
            </div>
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-[310px_310px_274px] items-center gap-6 px-4 pb-6 lg:pb-0 lg:pl-0 lg:-ml-[17px] lg:pr-6 relative">
              {/* Figma Trang chủ hiện 2 combo giá cao nhất; danh sách đang xếp giá tăng dần nên lấy 2 cái cuối. */}
              {comboList.slice(-2).map((combo) => (
                <ComboCard key={combo.id} combo={combo} />
              ))}
              {voucher && (
                <VoucherHighlight code={voucher.code} text={blocks.combos.voucherText} />
              )}
            </div>
          </div>
        </section>
      )}

      {blocks.specialties.enabled && specialties.length > 0 && (
        <section className={`${CONTAINER} mt-[72px]`}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-[28px] md:text-4xl leading-[44px] font-bold text-ink">
                {blocks.specialties.title}
              </h2>
              <p className="mt-1 text-base leading-6 text-muted">{blocks.specialties.subtitle}</p>
            </div>
            <Link
              href="/products?category=dac-san"
              className="flex items-center gap-2 text-base font-semibold text-primary hover:underline"
            >
              Khám phá đặc sản
              <ArrowRight className="size-5" />
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {specialties.map((product) => (
              <ProductCard key={product.id} product={product} variant="spec" />
            ))}
          </div>
        </section>
      )}

      {blocks.testimonials.enabled && testimonials.length > 0 && (
        <section className="mt-[72px]">
          <div className={`${CONTAINER} text-center`}>
            <h2 className="text-[28px] md:text-4xl leading-[44px] font-bold text-ink">
              {blocks.testimonials.title}
            </h2>
            <p className="mt-1 text-base leading-6 text-muted">{blocks.testimonials.subtitle}</p>
          </div>
          {/* Figma 243:36201: dải đánh giá chạy ngang liên tục (8 giây cho 4 thẻ), rê chuột vẫn chạy. */}
          <div className="testimonial-marquee mt-8 mx-auto max-w-[1440px] overflow-hidden">
            <div
              className="testimonial-track"
              style={{ '--marquee-duration': `${testimonialLoop.length * 2}s` } as CSSProperties}
            >
              {[0, 1].map((copy) => (
                <ul key={copy} aria-hidden={copy === 1 ? true : undefined} className="testimonial-set">
                  {testimonialLoop.map((review, index) => (
                    <li
                      key={`${review.id}-${index}`}
                      className="shrink-0 w-[85vw] max-w-[421px] bg-white rounded-2xl px-6 py-4 flex gap-[17px]"
                    >
                      <Avatar name={review.customerName} src={review.customerAvatar} size={64} />
                      <div className="flex-1 min-w-0 flex flex-col gap-2">
                        <div className="flex flex-col gap-1">
                          <p className="text-sm leading-5 font-semibold text-ink">{review.customerName}</p>
                          <p className="flex gap-1" aria-label={`${review.rating} trên 5 sao`}>
                            {Array.from({ length: review.rating }, (_, i) => (
                              <img key={i} src="/images/user/icon-star.svg" alt="" className="size-5" />
                            ))}
                          </p>
                        </div>
                        <p className="text-base leading-6 text-ink-secondary">“{review.comment}”</p>
                      </div>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
