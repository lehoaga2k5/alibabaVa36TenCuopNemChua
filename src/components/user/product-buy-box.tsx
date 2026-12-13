'use client';

/** Số lượng + nút "Thêm vào giỏ" / "Mua ngay" — Figma 435:3661 và 435:3673. Dùng cho cả sản phẩm và combo. */

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { CartLineKind } from '@/actions/user/cart-pricing';
import { useCart } from './cart-provider';

export function ProductBuyBox({
  kind = 'product',
  itemId,
  name,
  maxQuantity,
}: {
  kind?: CartLineKind;
  itemId: number;
  name: string;
  /** Số lượng còn mua được (đã giới hạn tối đa 99). 0 = hết hàng. */
  maxQuantity: number;
}) {
  const router = useRouter();
  const { lines, addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const inCart = lines.find((l) => l.kind === kind && l.id === itemId)?.quantity ?? 0;
  const canAdd = Math.max(maxQuantity - inCart, 0);
  const outOfStock = maxQuantity <= 0;
  const clamp = (value: number) => Math.min(Math.max(1, value), Math.max(canAdd, 1));

  function addToCart(openDrawer = true): boolean {
    if (canAdd <= 0) return false;
    addItem(kind, itemId, clamp(quantity), { openDrawer });
    setQuantity(1);
    return true;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <p className="text-[18.3px] leading-[22.9px] font-bold text-ink">Số lượng</p>
        <div className="flex h-[43.5px] items-center rounded-[20.6px] border-[2.3px] border-[#E9E2D7]">
          <button
            type="button"
            onClick={() => setQuantity((q) => clamp(q - 1))}
            disabled={outOfStock || quantity <= 1}
            aria-label={`Giảm số lượng ${name}`}
            className="h-[39px] w-[43.5px] rounded-[19.5px] text-[22.9px] text-ink hover:bg-surface disabled:opacity-35"
          >
            −
          </button>
          <span
            aria-live="polite"
            className="grid h-[39px] w-[50.4px] place-items-center rounded-[9.2px] bg-white text-[20.6px] font-bold text-ink tabular-nums"
          >
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((q) => clamp(q + 1))}
            disabled={outOfStock || quantity >= canAdd}
            aria-label={`Tăng số lượng ${name}`}
            className="h-[39px] w-[43.5px] rounded-[19.5px] text-[25.2px] text-ink hover:bg-surface disabled:opacity-35"
          >
            +
          </button>
        </div>
      </div>

      {outOfStock ? (
        <p className="rounded-2xl bg-danger-soft/60 px-4 py-3 text-base font-medium text-danger-dark">
          {kind === 'combo' ? 'Combo' : 'Sản phẩm'} tạm hết hàng. Bạn có thể chat với cửa hàng để được báo khi có hàng.
        </p>
      ) : (
        canAdd <= 0 && (
          <p className="text-sm text-danger-dark">
            Giỏ hàng đã có {inCart} {kind === 'combo' ? 'combo' : 'sản phẩm'} — đúng bằng số lượng còn lại trong kho.
          </p>
        )
      )}

      <div className="flex flex-col sm:flex-row gap-4 sm:gap-[27px]">
        <button
          type="button"
          onClick={() => addToCart()}
          disabled={outOfStock || canAdd <= 0}
          className="flex-1 h-[57px] flex items-center justify-center gap-[18px] rounded-[28.6px] border-[2.3px] border-primary text-[21px] font-bold text-primary hover:bg-primary/5 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <img src="/images/user/icon-cart-green.svg" alt="" className="size-[36.6px]" />
          Thêm vào giỏ
        </button>
        <button
          type="button"
          onClick={() => {
            if (addToCart(false) || inCart > 0) router.push('/checkout');
          }}
          disabled={outOfStock}
          className="flex-1 h-[57px] flex items-center justify-center rounded-[28.6px] bg-primary text-[21px] font-bold text-white hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Mua ngay
        </button>
      </div>
    </div>
  );
}
