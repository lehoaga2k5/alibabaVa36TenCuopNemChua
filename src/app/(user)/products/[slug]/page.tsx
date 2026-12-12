/**
 * 👤 THÀNH VIÊN B — CHI TIẾT SẢN PHẨM
 * Figma Node: 432:2272
 * Link: https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=432-2272
 */

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  getActiveProductBySlug,
  getProductReviews,
  getRelatedProducts,
  isNemProduct,
  productImages,
} from '@/actions/user/catalog';
import { compactCount, CONTAINER, discountPercent, formatPrice } from '@/components/user/format';
import { ProductBuyBox } from '@/components/user/product-buy-box';
import { ProductCard } from '@/components/user/product-card';
import { ProductGallery } from '@/components/user/product-gallery';
import { ProductReviews } from '@/components/user/product-reviews';
import { getCurrentCustomer } from '@/actions/user/session';

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const product = await getActiveProductBySlug((await params).slug);
  return { title: product ? `${product.name} — Nem Chua 36` : 'Không tìm thấy sản phẩm — Nem Chua 36' };
}

export default async function UserProductDetailPage({ params }: { params: Params }) {
  const product = await getActiveProductBySlug((await params).slug);
  if (!product) notFound();

  const customer = await getCurrentCustomer();
  const [reviews, related] = await Promise.all([
    getProductReviews(product.id, customer?.id ?? null),
    getRelatedProducts(product),
  ]);
  const loginHref = `/login?next=${encodeURIComponent(`/products/${product.slug}#danh-gia`)}`;
  const percent = discountPercent(product.price, product.originalPrice);
  const maxQuantity = Math.min(Math.max(product.stock, 0), 99);

  const guides = [
    { icon: '/images/user/guide-snowflake.svg', text: product.storageGuide, framed: false },
    { icon: '/images/user/guide-serving.svg', text: product.usageGuide, framed: false },
    {
      icon: '/images/user/guide-pepper.svg',
      text: product.shelfLifeDays > 0 ? `Hạn sử dụng ${product.shelfLifeDays} ngày kể từ ngày sản xuất` : '',
      framed: true,
    },
  ].filter((g) => g.text.trim() !== '');

  return (
    <div className="relative pb-[157px]">
      <img
        src="/images/user/bamboo-corner.webp"
        alt=""
        aria-hidden
        className="hidden lg:block absolute right-0 -top-[15px] w-[202.5px] h-[178.6px] pointer-events-none"
      />

      <section className={`${CONTAINER} relative pt-6 grid grid-cols-1 lg:grid-cols-2 gap-6`}>
        <ProductGallery images={productImages(product)} name={product.name} />

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2 lg:pr-[60px]">
            <h1 className="text-[30px] md:text-[35.5px] leading-[43.5px] font-bold text-primary">{product.name}</h1>
            <p className="flex flex-wrap items-center gap-x-1 pt-0.5">
              <span className="text-[22.9px] leading-[27.5px] font-bold text-[#FBD102]" aria-hidden>
                ★
              </span>
              {product.reviewCount > 0 && (
                <span className="pl-1 text-[19.5px] leading-[22.9px] font-bold text-danger-dark">{product.rating}</span>
              )}
              <span className="pl-1.5 text-[17.6px] leading-[20.6px] text-[#5B605B]">
                {product.reviewCount > 0 ? `(${product.reviewCount} đánh giá)` : 'Chưa có đánh giá'}
              </span>
              <span className="pl-6 text-[17.6px] leading-[20.6px] text-[#5B605B]">
                Đã bán {compactCount(product.soldCount)}
                {product.soldCount >= 1000 ? '+' : ''}
              </span>
            </p>
          </div>

          <p className="flex flex-wrap items-start gap-1 pt-[11px]">
            <span className="text-[30.2px] leading-[41.2px] font-bold text-danger-dark">{formatPrice(product.price)}</span>
            {percent > 0 && product.originalPrice && (
              <>
                <span className="pl-1 pt-[9px] text-[16.9px] leading-[20.6px] text-[#73736C] line-through">
                  {formatPrice(product.originalPrice)}
                </span>
                <span className="ml-2 mt-[9px] grid h-8 w-[68.7px] place-items-center rounded-[11.4px] bg-[#FDE3DC] text-base font-bold text-danger-dark">
                  -{percent}%
                </span>
              </>
            )}
          </p>

          <ProductBuyBox productId={product.id} name={product.name} maxQuantity={maxQuantity} />
        </div>
      </section>

      <section className={`${CONTAINER} pt-[50px]`}>
        <div className="rounded-[25.3px] bg-[#FDFBF8]">
          <div className="flex flex-col lg:flex-row border-b border-[#BFBFBF] pb-6">
            <div className="lg:w-[772px] pt-[22.5px] px-6">
              <h2 className="text-[26px] md:text-[31px] leading-[38px] font-bold text-primary">Mô tả sản phẩm</h2>
              <p className="pt-[15.5px] max-w-[720px] text-lg md:text-[20.4px] leading-[31px] text-ink whitespace-pre-line">
                {product.description}
              </p>
              {product.weightSpec && (
                <p className="pt-3 text-base leading-6 text-ink-secondary">Quy cách: {product.weightSpec}</p>
              )}
            </div>
            <div className="flex-1 flex justify-center items-start pt-6 lg:pt-[1.4px]">
              {isNemProduct(product) ? (
                <img src="/images/user/auth-tray.webp" alt="" aria-hidden className="w-[296px] h-[222px] object-contain" />
              ) : (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-[296px] h-[222px] object-cover rounded-[22px]"
                />
              )}
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-8 lg:gap-[99px] pb-6">
            <div className="lg:w-[481px] px-6 pt-0">
              <h2 className="h-[50.6px] flex items-center text-[24px] md:text-[26.7px] leading-[32.3px] font-bold text-primary">
                Thành phần
              </h2>
              <p className="pt-[9.8px] max-w-[461px] text-lg md:text-[20.4px] leading-[31px] text-ink">
                {product.ingredients || 'Đang cập nhật.'}
              </p>
            </div>
            {guides.length > 0 && (
              <div className="flex-1 px-6 lg:px-0 py-2 flex flex-col gap-6">
                <div className="flex items-center gap-2">
                  <span className="grid place-items-center size-11 rounded-[27px] bg-[#F6F8E6]">
                    <img src="/images/user/icon-guide.svg" alt="" className="size-5" />
                  </span>
                  <h2 className="text-[24px] md:text-[26.7px] leading-[32.3px] font-bold text-primary">
                    Hướng dẫn sử dụng
                  </h2>
                </div>
                <ul className="grid grid-cols-1 sm:grid-cols-3 lg:w-[709px] gap-4 sm:gap-0">
                  {guides.map((guide) => (
                    <li key={guide.icon} className="flex flex-col items-center">
                      {guide.framed ? (
                        <span className="grid place-items-center size-[74px] rounded-[55px] bg-[#ECF1CF] pb-[3px]">
                          <img src={guide.icon} alt="" className="size-[38px]" />
                        </span>
                      ) : (
                        <img src={guide.icon} alt="" className="size-[74px]" />
                      )}
                      <p className="max-w-[236px] text-center text-[18.3px] leading-[26.7px] text-ink">{guide.text}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className={`${CONTAINER} pt-[35px]`} id="danh-gia">
        <h2 className="text-[26px] md:text-[31px] leading-[49px] font-bold text-primary xl:pl-1">Đánh giá từ khách hàng</h2>
        <ProductReviews reviews={reviews} isLoggedIn={customer !== null} loginHref={loginHref} />
      </section>

      {related.length > 0 && (
        <section className={`${CONTAINER} pt-10`}>
          <h2 className="text-2xl leading-8 font-semibold text-ink">Có thể bạn cũng thích</h2>
          <p className="mt-1 text-sm leading-5 text-muted">Những sản phẩm đặc sản được nhiều khách hàng lựa chọn</p>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
