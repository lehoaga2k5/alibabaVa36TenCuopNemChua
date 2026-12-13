/**
 * Các kiểu thẻ của trang Sản phẩm — Figma 263:36362.
 * (Thẻ sản phẩm dọc 310px dùng chung ProductCard của Trang chủ.)
 */

import Link from 'next/link';
import type { ComboSummary, ProductWithRating } from '@/actions/user/catalog';
import { AddToCartIconButton, AddToCartTextButton } from './add-to-cart-button';
import { CARD_HOVER, CARD_LINK_COVER, formatAmount, formatPrice } from './format';

function OldPrice({
  value,
  current,
  className,
  withUnit = true,
}: {
  value: number | null;
  current: number;
  className: string;
  withUnit?: boolean;
}) {
  if (!value || value <= current) return null;
  return (
    <span className={`line-through text-muted ${className}`}>{withUnit ? formatPrice(value) : formatAmount(value)}</span>
  );
}

/** Thẻ sản phẩm lớn 644×649 (Figma 353:1114). */
export function FeaturedProductCard({ product }: { product: ProductWithRating }) {
  const href = `/products/${product.slug}`;
  const outOfStock = product.stock <= 0;
  return (
    <article className={`relative bg-white rounded-2xl flex flex-col lg:min-h-[649px] ${CARD_HOVER}`}>
      <div className="h-[260px] sm:h-[429px] rounded-2xl overflow-hidden bg-surface">
        <img src={product.imageUrl} alt="" className="size-full object-cover" />
      </div>
      <div className="flex-1 flex flex-col justify-end gap-4 px-6 pt-4 pb-6">
        <div className="min-w-0 flex flex-col gap-2">
          <Link
            href={href}
            className={`text-[28px] sm:text-4xl leading-[44px] font-bold text-ink hover:text-primary focus-visible:outline-none ${CARD_LINK_COVER} focus-visible:after:outline-2 focus-visible:after:outline-primary`}
          >
            {product.name}
          </Link>
          <p className="max-w-[394px] text-base leading-6 text-ink-secondary line-clamp-2">
            {product.description}
          </p>
          <p className="flex items-center gap-1">
            <img src="/images/user/icon-star.svg" alt="" className="size-5" />
            {product.reviewCount > 0 ? (
              <>
                <span className="text-lg leading-6 font-semibold text-ink-secondary">{product.rating}</span>
                <span className="text-base leading-6 text-muted">({product.reviewCount} đánh giá)</span>
              </>
            ) : (
              <span className="text-base leading-6 text-muted">Chưa có đánh giá</span>
            )}
          </p>
          <p className="flex items-center gap-2 whitespace-nowrap">
            <span className="text-[28px] leading-9 font-semibold text-[#A60302]">
              {formatPrice(product.price)}
            </span>
            <OldPrice
              value={product.originalPrice}
              current={product.price}
              className="text-base leading-6 font-medium"
            />
          </p>
        </div>
        <AddToCartTextButton
          kind="product"
          id={product.id}
          name={product.name}
          disabled={outOfStock}
          className="relative z-10 self-start sm:absolute sm:right-6 sm:bottom-6"
        />
      </div>
    </article>
  );
}

/** Thẻ combo nổi bật 644×248 nền nâu (Figma 357:1440). */
export function FeaturedComboCard({ combo }: { combo: ComboSummary }) {
  return (
    <article className={`relative w-full lg:w-[644px] shrink-0 rounded-2xl overflow-hidden bg-[#9B642D] min-h-[248px] flex flex-col sm:block ${CARD_HOVER}`}>
      {/* Phủ cả thẻ: bấm vào đâu (trừ nút giỏ hàng) cũng mở trang chi tiết combo. */}
      <Link
        href={`/combos/${combo.slug}`}
        aria-label={`Xem chi tiết ${combo.name}`}
        className="absolute inset-0 z-20 rounded-2xl focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
      />
      <img
        src={combo.imageUrl}
        alt=""
        className="relative z-10 h-[200px] sm:absolute sm:left-0 sm:top-0 sm:h-[248px] w-full sm:w-[418px] object-cover sm:rounded-tr-[113px] sm:rounded-br-[121px]"
      />
      <div className="relative sm:absolute sm:left-[440px] sm:top-4 sm:w-[192px] px-4 pt-4 sm:p-0 flex flex-col gap-1 text-white">
        <h3 className="text-2xl leading-8 font-semibold">{combo.name}</h3>
        <p className="w-full sm:w-[183px] text-sm leading-5 line-clamp-3">{combo.description}</p>
        {combo.servingNote && (
          <p className="flex items-center gap-[7px] text-sm leading-5">
            <img src="/images/user/icon-box-white.svg" alt="" className="size-4" />
            {combo.servingNote}
          </p>
        )}
      </div>
      <div className="relative z-30 sm:absolute sm:left-[258px] sm:top-[167px] sm:w-[386px] sm:h-[81px] m-4 sm:m-0 rounded-2xl bg-[#FCEED6] sm:pl-[200px] p-3 sm:pr-3 sm:py-0 flex flex-col justify-center gap-1">
        <p className="flex items-center gap-[26px] whitespace-nowrap">
          {/* Figma 357:1419 ghi "180.000" / "250.000", không kèm "đ". */}
          <span className="text-xl leading-7 font-semibold text-danger-dark">{formatAmount(combo.comboPrice)}</span>
          <OldPrice value={combo.originalPrice} current={combo.comboPrice} className="text-xs leading-4" withUnit={false} />
        </p>
        <AddToCartTextButton
          kind="combo"
          id={combo.id}
          name={combo.name}
          disabled={!combo.available}
          className="w-full"
        />
      </div>
    </article>
  );
}

/** Thẻ combo ngang nhỏ 310×112 (Figma 353:1291). */
export function ComboMiniCard({ combo }: { combo: ComboSummary }) {
  return (
    <article className={`relative h-[112px] bg-white rounded-xl pl-28 pr-2 pt-2 pb-4 flex items-end justify-between gap-2 ${CARD_HOVER}`}>
      <img
        src={combo.imageUrl}
        alt=""
        className="absolute left-1.5 top-1.5 w-[97px] h-[99px] rounded-xl object-cover bg-surface"
      />
      <div className="min-w-0 h-[88px] flex flex-col justify-center gap-2">
        <h3 className="text-sm leading-5 font-semibold text-ink truncate">
          <Link
            href={`/combos/${combo.slug}`}
            className={`hover:text-primary focus-visible:outline-none ${CARD_LINK_COVER} focus-visible:after:outline-2 focus-visible:after:outline-primary`}
          >
            {combo.name}
          </Link>
        </h3>
        <p className="max-w-[140px] text-xs leading-4 text-ink-secondary line-clamp-2">{combo.itemsCountText}</p>
        <p className="flex items-center gap-1 whitespace-nowrap">
          <span className="text-sm leading-5 font-semibold text-[#A60302]">{formatPrice(combo.comboPrice)}</span>
          <OldPrice value={combo.originalPrice} current={combo.comboPrice} className="text-xs leading-4" />
        </p>
      </div>
      <div className="relative z-10">
        <AddToCartIconButton kind="combo" id={combo.id} name={combo.name} size="sm" disabled={!combo.available} />
      </div>
    </article>
  );
}

/** Thẻ đặc sản ngang 421×132 (Figma 357:1521). */
export function SpecialtyRowCard({ product }: { product: ProductWithRating }) {
  const href = `/products/${product.slug}`;
  return (
    <article className={`relative h-[132px] bg-white rounded-xl pl-[150px] sm:pl-[212px] pr-2 pt-2 pb-4 flex items-end justify-between gap-2 ${CARD_HOVER}`}>
      <div className="absolute left-2 top-[5px] w-[134px] sm:w-[187px] h-[122px] rounded-xl overflow-hidden bg-surface">
        <img src={product.imageUrl} alt="" className="size-full object-cover" />
      </div>
      <div className="min-w-0 h-[88px] flex flex-col justify-center gap-2">
        <Link
          href={href}
          className={`text-sm leading-5 font-semibold text-ink truncate hover:text-primary focus-visible:outline-none ${CARD_LINK_COVER} focus-visible:after:outline-2 focus-visible:after:outline-primary`}
        >
          {product.name}
        </Link>
        <p className="text-xs leading-4 text-ink-secondary truncate">{product.weightSpec}</p>
        <p className="flex items-center gap-1 text-xs leading-4">
          <img src="/images/user/icon-star-16.svg" alt="" className="size-4" />
          {product.reviewCount > 0 ? (
            <>
              <span className="text-ink-secondary">{product.rating}</span>
              <span className="text-muted">({product.reviewCount} đánh giá)</span>
            </>
          ) : (
            <span className="text-muted">Chưa có đánh giá</span>
          )}
        </p>
        <p className="flex items-center gap-1 whitespace-nowrap">
          <span className="text-sm leading-5 font-semibold text-[#A60302]">{formatPrice(product.price)}</span>
          <OldPrice value={product.originalPrice} current={product.price} className="text-xs leading-4" />
        </p>
      </div>
      <div className="relative z-10">
        <AddToCartIconButton
          kind="product"
          id={product.id}
          name={product.name}
          size="sm"
          disabled={product.stock <= 0}
        />
      </div>
    </article>
  );
}
