/**
 * Thẻ sản phẩm — Figma Frame 2087328673 (224:1183), rộng 310px.
 * variant="rating": Sản phẩm bán chạy (hiện sao & số đánh giá)
 * variant="spec":   Tinh hoa đặc sản (hiện quy cách đóng gói)
 */

import Link from 'next/link';
import type { ProductWithRating } from '@/actions/user/catalog';
import { AddToCartIconButton } from './add-to-cart-button';
import { CARD_HOVER, CARD_LINK_COVER, formatPrice } from './format';

export function ProductCard({
  product,
  variant = 'rating',
}: {
  product: ProductWithRating;
  variant?: 'rating' | 'spec';
}) {
  const href = `/products/${product.slug}`;
  const outOfStock = product.stock <= 0;

  return (
    // Figma 224:1202: bấm vào đâu trên thẻ cũng mở trang chi tiết; rê chuột thì thẻ nhấc lên.
    <article className={`relative bg-white rounded-2xl flex flex-col ${CARD_HOVER}`}>
      <div className="h-[193px] rounded-2xl overflow-hidden bg-surface">
        <img src={product.imageUrl} alt="" className="size-full object-cover" />
      </div>
      <div className="flex items-end gap-[18px] px-5 pt-[15px] pb-4 flex-1">
        <div className="flex-1 min-w-0 flex flex-col gap-2">
          <Link
            href={href}
            className={`text-lg leading-6 font-semibold text-ink truncate hover:text-primary focus-visible:outline-none ${CARD_LINK_COVER} focus-visible:after:outline-2 focus-visible:after:outline-primary`}
          >
            {product.name}
          </Link>
          {variant === 'rating' ? (
            <p className="flex items-center gap-1">
              <img src="/images/user/icon-star.svg" alt="" className="size-5" />
              {product.reviewCount > 0 ? (
                <>
                  <span className="text-sm leading-5 text-ink-secondary">{product.rating}</span>
                  <span className="text-xs leading-4 font-medium text-muted">
                    ({product.reviewCount} đánh giá)
                  </span>
                </>
              ) : (
                <span className="text-xs leading-4 font-medium text-muted">Chưa có đánh giá</span>
              )}
            </p>
          ) : (
            <p className="text-sm leading-5 text-ink-secondary truncate">{product.weightSpec}</p>
          )}
          <p className="flex items-center gap-2 whitespace-nowrap">
            <span className="text-xl leading-7 font-semibold text-[#A60302]">
              {formatPrice(product.price)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-xs leading-4 font-medium text-muted line-through">
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </p>
          {outOfStock && <p className="text-xs font-medium text-danger">Tạm hết hàng</p>}
        </div>
        <div className="relative z-10">
          <AddToCartIconButton kind="product" id={product.id} name={product.name} disabled={outOfStock} />
        </div>
      </div>
    </article>
  );
}
