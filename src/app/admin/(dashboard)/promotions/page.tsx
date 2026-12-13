/**
 * 🛠️ THÀNH VIÊN A — QUẢN LÝ KHUYẾN MÃI (VOUCHER, CHƯƠNG TRÌNH KM, COMBO)
 * Figma Nodes: 772:9350 (Voucher), 761:6264 (Chương trình KM), 733:7029 (Combo ưu đãi)
 */

import { asc, desc, eq } from 'drizzle-orm';
import { PromotionsManager, type PromoTab } from '@/components/admin/promotions-manager';
import { comboItems, combos, db, products, promotions, vouchers } from '@/db';

export const dynamic = 'force-dynamic';

function normalizeTab(raw?: string): PromoTab {
  if (raw === 'programs' || raw === 'combos') return raw;
  return 'vouchers';
}

export default async function AdminPromotionsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  const activeTab = normalizeTab(tab);

  const [voucherRows, promotionRows, comboRows, comboItemRows, productList] = await Promise.all([
    db.select().from(vouchers).orderBy(desc(vouchers.id)),
    db
      .select({
        id: promotions.id,
        name: promotions.name,
        description: promotions.description,
        promoType: promotions.promoType,
        productName: products.name,
        buyQty: promotions.buyQty,
        giftQty: promotions.giftQty,
        startDate: promotions.startDate,
        endDate: promotions.endDate,
        status: promotions.status,
      })
      .from(promotions)
      .leftJoin(products, eq(promotions.productId, products.id))
      .orderBy(desc(promotions.id)),
    db.select().from(combos).orderBy(desc(combos.id)),
    db
      .select({
        comboId: comboItems.comboId,
        quantity: comboItems.quantity,
        productName: products.name,
      })
      .from(comboItems)
      .innerJoin(products, eq(comboItems.productId, products.id)),
    db
      .select({
        id: products.id,
        name: products.name,
        price: products.price,
        unit: products.unit,
      })
      .from(products)
      .orderBy(asc(products.name)),
  ]);

  const itemsMap = new Map<number, string[]>();
  for (const ci of comboItemRows) {
    const arr = itemsMap.get(ci.comboId) ?? [];
    arr.push(`${ci.quantity} × ${ci.productName}`);
    itemsMap.set(ci.comboId, arr);
  }

  const enrichedCombos = comboRows.map((c) => ({
    ...c,
    itemsText: (itemsMap.get(c.id) ?? []).join(' + '),
  }));

  return (
    <PromotionsManager
      activeTab={activeTab}
      vouchers={voucherRows}
      promotions={promotionRows}
      combos={enrichedCombos}
      productOptions={productList}
    />
  );
}
