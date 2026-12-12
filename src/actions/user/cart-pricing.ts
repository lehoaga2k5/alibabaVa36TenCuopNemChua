import { inArray } from 'drizzle-orm';
import { comboItems, combos, db, products } from '@/db';

/**
 * Giỏ hàng lưu trên trình duyệt chỉ gồm loại + id + số lượng.
 * Mọi thông tin giá, tồn kho, trạng thái đều được đọc lại từ database tại đây,
 * nên client không thể tự sửa giá.
 */

export type CartLineKind = 'product' | 'combo';

export interface CartLine {
  kind: CartLineKind;
  id: number;
  quantity: number;
}

export interface PricedCartItem {
  key: string;
  kind: CartLineKind;
  id: number;
  name: string;
  href: string;
  imageUrl: string;
  note: string;
  unitPrice: number;
  quantity: number;
  /** Số lượng tối đa có thể đặt (theo tồn kho hiện tại). */
  maxQuantity: number;
  /** Lý do không thể đặt món này (ngừng bán, hết hàng...). Rỗng nếu mua được. */
  problem: string;
}

export const MAX_QUANTITY_PER_ITEM = 99;
const MAX_CART_LINES = 50;

export function cartLineKey(kind: CartLineKind, id: number): string {
  return `${kind}-${id}`;
}

/** Làm sạch dữ liệu giỏ hàng gửi từ client: bỏ dòng sai, gộp dòng trùng. */
export function sanitizeCartLines(input: unknown): CartLine[] {
  if (!Array.isArray(input)) return [];
  const merged = new Map<string, CartLine>();
  for (const raw of input.slice(0, MAX_CART_LINES)) {
    if (!raw || typeof raw !== 'object') continue;
    const { kind, id, quantity } = raw as Record<string, unknown>;
    if (kind !== 'product' && kind !== 'combo') continue;
    if (!Number.isSafeInteger(id) || (id as number) <= 0) continue;
    if (!Number.isSafeInteger(quantity) || (quantity as number) <= 0) continue;
    const key = cartLineKey(kind, id as number);
    const previous = merged.get(key)?.quantity ?? 0;
    merged.set(key, {
      kind,
      id: id as number,
      quantity: Math.min(previous + (quantity as number), MAX_QUANTITY_PER_ITEM),
    });
  }
  return [...merged.values()];
}

export async function priceCartLines(lines: CartLine[]): Promise<PricedCartItem[]> {
  if (lines.length === 0) return [];

  const comboIds = lines.filter((l) => l.kind === 'combo').map((l) => l.id);
  const comboRows = comboIds.length
    ? await db.select().from(combos).where(inArray(combos.id, comboIds))
    : [];
  const componentRows = comboIds.length
    ? await db.select().from(comboItems).where(inArray(comboItems.comboId, comboIds))
    : [];

  const productIds = new Set(lines.filter((l) => l.kind === 'product').map((l) => l.id));
  componentRows.forEach((c) => productIds.add(c.productId));
  const productRows = productIds.size
    ? await db.select().from(products).where(inArray(products.id, [...productIds]))
    : [];
  const productById = new Map(productRows.map((p) => [p.id, p]));

  const items: PricedCartItem[] = [];
  for (const line of lines) {
    if (line.kind === 'product') {
      const product = productById.get(line.id);
      if (!product) continue;
      const maxQuantity = Math.min(product.stock, MAX_QUANTITY_PER_ITEM);
      items.push({
        key: cartLineKey('product', product.id),
        kind: 'product',
        id: product.id,
        name: product.name,
        href: `/products/${product.slug}`,
        imageUrl: product.imageUrl,
        note: product.weightSpec || product.unit,
        unitPrice: product.price,
        quantity: line.quantity,
        maxQuantity,
        problem:
          product.status !== 'active'
            ? 'Sản phẩm đã ngừng bán'
            : maxQuantity <= 0
              ? 'Sản phẩm tạm hết hàng'
              : line.quantity > maxQuantity
                ? `Chỉ còn ${maxQuantity} ${product.unit.toLowerCase()}`
                : '',
      });
      continue;
    }

    const combo = comboRows.find((c) => c.id === line.id);
    if (!combo) continue;
    const components = componentRows.filter((c) => c.comboId === combo.id);
    let maxQuantity = components.length ? MAX_QUANTITY_PER_ITEM : 0;
    let componentInactive = false;
    for (const component of components) {
      const product = productById.get(component.productId);
      if (!product || product.status !== 'active') {
        componentInactive = true;
        maxQuantity = 0;
        break;
      }
      maxQuantity = Math.min(maxQuantity, Math.floor(product.stock / component.quantity));
    }
    items.push({
      key: cartLineKey('combo', combo.id),
      kind: 'combo',
      id: combo.id,
      name: combo.name,
      href: `/combos/${combo.slug}`,
      imageUrl: combo.imageUrl,
      note: combo.servingNote ? `Combo ${combo.servingNote}` : 'Combo ưu đãi',
      unitPrice: combo.comboPrice,
      quantity: line.quantity,
      maxQuantity,
      problem:
        combo.status !== 'active' || componentInactive
          ? 'Combo đã ngừng bán'
          : maxQuantity <= 0
            ? 'Combo tạm hết hàng'
            : line.quantity > maxQuantity
              ? `Chỉ còn đủ hàng cho ${maxQuantity} combo`
              : '',
    });
  }
  return items;
}
