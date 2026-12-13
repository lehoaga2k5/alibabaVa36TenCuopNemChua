'use client';

import type { CartLineKind } from '@/actions/user/cart-pricing';
import { useCart } from './cart-provider';

interface AddToCartProps {
  kind: CartLineKind;
  id: number;
  name: string;
  disabled?: boolean;
}

/**
 * Nút giỏ hàng tròn xanh trên thẻ sản phẩm/combo.
 * size="md": 40px (Figma Frame 2087328650) — size="sm": 24px trên thẻ ngang nhỏ.
 */
export function AddToCartIconButton({
  kind,
  id,
  name,
  disabled = false,
  size = 'md',
}: AddToCartProps & { size?: 'md' | 'sm' }) {
  const { addItem } = useCart();
  const isSmall = size === 'sm';
  return (
    <button
      type="button"
      onClick={() => addItem(kind, id)}
      disabled={disabled}
      aria-label={disabled ? `${name} tạm hết hàng` : `Thêm ${name} vào giỏ hàng`}
      title={disabled ? 'Tạm hết hàng' : 'Thêm vào giỏ hàng'}
      className={`grid place-items-center shrink-0 rounded-2xl bg-primary hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:bg-muted disabled:cursor-not-allowed ${
        isSmall ? 'size-6 p-1' : 'size-10'
      }`}
    >
      {isSmall ? (
        <img src="/images/user/icon-cart-mini.svg" alt="" className="w-[14.5px] h-[13px]" />
      ) : (
        <img src="/images/user/icon-cart-white.svg" alt="" className="size-6" />
      )}
    </button>
  );
}

/** Nút "Thêm vào giỏ" có chữ (Figma Frame 2087328733). */
export function AddToCartTextButton({
  kind,
  id,
  name,
  disabled = false,
  className = '',
}: AddToCartProps & { className?: string }) {
  const { addItem } = useCart();
  return (
    <button
      type="button"
      onClick={() => addItem(kind, id)}
      disabled={disabled}
      aria-label={disabled ? `${name} tạm hết hàng` : `Thêm ${name} vào giỏ hàng`}
      className={`flex items-center justify-center gap-[11px] rounded-2xl bg-primary px-4 py-2 text-base leading-6 font-medium text-white hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:bg-muted disabled:cursor-not-allowed ${className}`}
    >
      <img src="/images/user/icon-cart-white.svg" alt="" className="size-6" />
      {disabled ? 'Tạm hết hàng' : 'Thêm vào giỏ'}
    </button>
  );
}
