/**
 * Đọc đơn hàng cho phía USER (chạy trên server, không có 'use server').
 * Dùng chung bảng orders / order_items / order_status_logs với ADMIN.
 */

import { asc, desc, eq, inArray } from 'drizzle-orm';
import { comboItems, combos, db, orderItems, orders, orderStatusLogs, products, type Order } from '@/db';
import type { OrderStatus } from '@/components/user/order-status';

export type { OrderStatus } from '@/components/user/order-status';

export interface OrderLineView {
  id: number;
  kind: 'product' | 'combo' | null;
  refId: number | null;
  name: string;
  spec: string;
  imageUrl: string;
  href: string | null;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  /** Với combo: các sản phẩm bên trong (theo combo hiện tại trong database), số lượng cho 1 combo. */
  components: OrderComboPart[];
}

export interface OrderComboPart {
  productId: number;
  name: string;
  spec: string;
  imageUrl: string;
  quantity: number;
}

export interface OrderLogView {
  status: string;
  note: string;
  createdAt: string;
}

export interface OrderView {
  id: number;
  code: string;
  userId: number | null;
  status: OrderStatus;
  paymentStatus: 'unpaid' | 'paid';
  paymentMethod: string;
  createdAt: string;
  receiverName: string;
  receiverPhone: string;
  shippingAddress: string;
  note: string;
  subtotal: number;
  shippingFee: number;
  discountAmount: number;
  totalAmount: number;
  voucherCode: string | null;
  totalQuantity: number;
  items: OrderLineView[];
  /** Lịch sử trạng thái, cũ → mới. */
  logs: OrderLogView[];
}

/** "#nc000139 " → "NC000139". */
export function normalizeOrderCode(raw: string): string {
  return raw.trim().replace(/^#/, '').toUpperCase().slice(0, 30);
}

async function buildViews(rows: Order[]): Promise<OrderView[]> {
  if (rows.length === 0) return [];
  const orderIds = rows.map((o) => o.id);
  const [itemRows, logRows] = await Promise.all([
    db.select().from(orderItems).where(inArray(orderItems.orderId, orderIds)).orderBy(asc(orderItems.id)),
    db
      .select()
      .from(orderStatusLogs)
      .where(inArray(orderStatusLogs.orderId, orderIds))
      .orderBy(asc(orderStatusLogs.createdAt), asc(orderStatusLogs.id)),
  ]);

  const productIds = [...new Set(itemRows.map((i) => i.productId).filter((id): id is number => id !== null))];
  const comboIds = [...new Set(itemRows.map((i) => i.comboId).filter((id): id is number => id !== null))];
  const [productRows, comboRows] = await Promise.all([
    productIds.length ? db.select().from(products).where(inArray(products.id, productIds)) : Promise.resolve([]),
    comboIds.length ? db.select().from(combos).where(inArray(combos.id, comboIds)) : Promise.resolve([]),
  ]);
  const productById = new Map(productRows.map((p) => [p.id, p]));
  const comboById = new Map(comboRows.map((c) => [c.id, c]));
  const partRows = comboIds.length
    ? await db
        .select({
          comboId: comboItems.comboId,
          productId: products.id,
          name: products.name,
          weightSpec: products.weightSpec,
          unit: products.unit,
          imageUrl: products.imageUrl,
          quantity: comboItems.quantity,
        })
        .from(comboItems)
        .innerJoin(products, eq(comboItems.productId, products.id))
        .where(inArray(comboItems.comboId, comboIds))
        .orderBy(asc(comboItems.id))
    : [];

  return rows.map((order) => {
    const items: OrderLineView[] = itemRows
      .filter((item) => item.orderId === order.id)
      .map((item) => {
        const product = item.productId !== null ? productById.get(item.productId) : undefined;
        const combo = item.comboId !== null ? comboById.get(item.comboId) : undefined;
        const components: OrderComboPart[] = partRows
          .filter((part) => item.comboId !== null && part.comboId === item.comboId)
          .map((part) => ({
            productId: part.productId,
            name: part.name,
            spec: part.weightSpec || part.unit,
            imageUrl: part.imageUrl,
            quantity: part.quantity,
          }));
        // Figma: combo ghi "Gồm: Nem chua truyền thống + Nem vuông".
        const comboSpec = components.length
          ? `Gồm: ${components.map((c) => (c.quantity > 1 ? `${c.name} x${c.quantity}` : c.name)).join(' + ')}`
          : combo?.servingNote
            ? `Combo ${combo.servingNote}`
            : 'Combo ưu đãi';
        return {
          id: item.id,
          kind: item.productId !== null ? 'product' : item.comboId !== null ? 'combo' : null,
          refId: item.productId ?? item.comboId,
          // Giữ tên lúc đặt hàng (order_items.item_name) để không bị đổi khi ADMIN sửa sản phẩm.
          name: item.itemName,
          spec: product ? product.weightSpec || product.unit : item.comboId !== null ? comboSpec : '',
          imageUrl: product?.imageUrl || combo?.imageUrl || '',
          href: product ? `/products/${product.slug}` : combo ? '/combos' : null,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          lineTotal: item.lineTotal,
          components,
        };
      });
    return {
      id: order.id,
      code: order.orderCode,
      userId: order.userId,
      status: order.orderStatus,
      paymentStatus: order.paymentStatus,
      paymentMethod: order.paymentMethod,
      createdAt: order.createdAt,
      receiverName: order.receiverName,
      receiverPhone: order.receiverPhone,
      shippingAddress: order.shippingAddress,
      note: order.note ?? '',
      subtotal: order.subtotal,
      shippingFee: order.shippingFee,
      discountAmount: order.discountAmount,
      totalAmount: order.totalAmount,
      voucherCode: order.voucherCode,
      totalQuantity: items.reduce((sum, item) => sum + item.quantity, 0),
      items,
      logs: logRows
        .filter((log) => log.orderId === order.id)
        .map((log) => ({ status: log.status, note: log.note ?? '', createdAt: log.createdAt })),
    };
  });
}

export async function getOrdersForUser(userId: number): Promise<OrderView[]> {
  const rows = await db
    .select()
    .from(orders)
    .where(eq(orders.userId, userId))
    .orderBy(desc(orders.createdAt), desc(orders.id));
  return buildViews(rows);
}

export async function findOrderByCode(rawCode: string): Promise<OrderView | null> {
  const code = normalizeOrderCode(rawCode);
  if (!/^[A-Z0-9-]{3,30}$/.test(code)) return null;
  const rows = await db.select().from(orders).where(eq(orders.orderCode, code)).limit(1);
  const [view] = await buildViews(rows);
  return view ?? null;
}
