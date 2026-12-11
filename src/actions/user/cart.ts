'use server';

import { priceCartLines, sanitizeCartLines, type PricedCartItem } from './cart-pricing';
import { getStoreSettings } from './site-content';

export interface CartSnapshot {
  items: PricedCartItem[];
  freeShippingThreshold: number;
  defaultShippingFee: number;
}

/** Trả về thông tin giỏ hàng với giá và tồn kho mới nhất từ database. */
export async function getCartSnapshotAction(lines: unknown): Promise<CartSnapshot> {
  const [items, settings] = await Promise.all([
    priceCartLines(sanitizeCartLines(lines)),
    getStoreSettings(),
  ]);
  return {
    items,
    freeShippingThreshold: settings.freeShippingThreshold,
    defaultShippingFee: settings.defaultShippingFee,
  };
}
