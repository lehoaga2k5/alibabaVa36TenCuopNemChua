/**
 * Thẻ sản phẩm — Figma Frame 2087328673 (224:1183), rộng 310px.
 * variant="rating": Sản phẩm bán chạy (hiện sao & số đánh giá)
 * variant="spec":   Tinh hoa đặc sản (hiện quy cách đóng gói)
 */

import Link from 'next/link';
import type { ProductWithRating } from '@/actions/user/catalog';
import { AddToCartIconButton } from './add-to-cart-button';
import { formatPrice } from './format';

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
    <article className="group bg-white rounded-2xl overflow-hidden flex flex-col">
      <Link href={href} className="block h-[193px] rounded-2xl overflow-hidden bg-surface" tabIndex={-1}>
        <img
          src={product.imageUrl}
          alt={product.name}
          className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </Link>
      <div className="flex items-end gap-[18px] px-5 pt-[15px] pb-4 flex-1">
        <div className="flex-1 min-w-0 flex flex-col gap-2">
          <Link
            href={href}
            className="text-lg leading-6 font-semibold text-ink truncate hover:text-primary focus-visible:outline-2 focus-visible:outline-primary rounded"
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
        <AddToCartIconButton kind="product" id={product.id} name={product.name} disabled={outOfStock} />
      </div>
    </article>
  );
}
