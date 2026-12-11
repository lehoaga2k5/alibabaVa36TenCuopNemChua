'use client';

import type { CartLineKind } from '@/actions/user/cart-pricing';
import { useCart } from './cart-provider';

/** Nút giỏ hàng tròn xanh trên thẻ sản phẩm/combo (Figma Frame 2087328650). */
export function AddToCartIconButton({
  kind,
  id,
  name,
  disabled = false,
}: {
  kind: CartLineKind;
  id: number;
  name: string;
  disabled?: boolean;
}) {
  const { addItem } = useCart();
  return (
    <button
      type="button"
      onClick={() => addItem(kind, id)}
      disabled={disabled}
      aria-label={disabled ? `${name} tạm hết hàng` : `Thêm ${name} vào giỏ hàng`}
      title={disabled ? 'Tạm hết hàng' : 'Thêm vào giỏ hàng'}
      className="grid place-items-center size-10 shrink-0 rounded-2xl bg-primary hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:bg-muted disabled:cursor-not-allowed"
    >
      <img src="/images/user/icon-cart-white.svg" alt="" className="size-6" />
    </button>
  );
}
