/**
 * 🛠️ THÀNH VIÊN A — KHO HÀNG & QUẢN LÝ LÔ HẠN SỬ DỤNG (3 TAB FIGMA)
 * Figma Nodes: 841:13049 (Tổng quan kho), 841:13044 (Điều chỉnh kho), 842:13592 (Quản lý lô hàng)
 */

import { asc, desc, eq } from 'drizzle-orm';
import { WarehouseManager, type WarehouseTab } from '@/components/admin/warehouse-manager';
import { categories, db, inventoryBatches, inventoryTransactions, products } from '@/db';

export const dynamic = 'force-dynamic';

function getTodayIsoVN(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(
    new Date()
  );
}

function normalizeTab(raw?: string): WarehouseTab {
  if (raw === 'adjust' || raw === 'batches') return raw;
  return 'overview';
}

export default async function WarehousePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  const activeTab = normalizeTab(tab);

  const todayIso = getTodayIsoVN();
  const todayTs = Date.parse(todayIso);
  const msPerDay = 24 * 60 * 60 * 1000;

  const [productRows, batchRows, txRows] = await Promise.all([
    db
      .select({
        id: products.id,
        name: products.name,
        unit: products.unit,
        stock: products.stock,
        minStock: products.minStock,
        categoryName: categories.name,
      })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .orderBy(asc(products.name)),
    db
      .select({
        id: inventoryBatches.id,
        code: inventoryBatches.batchCode,
        productId: inventoryBatches.productId,
        productName: products.name,
        categoryName: categories.name,
        unit: products.unit,
        importedAt: inventoryBatches.importedAt,
        expiryDate: inventoryBatches.expiryDate,
        initial: inventoryBatches.quantityInitial,
        remaining: inventoryBatches.quantityRemaining,
        importPrice: inventoryBatches.importPrice,
      })
      .from(inventoryBatches)
      .innerJoin(products, eq(inventoryBatches.productId, products.id))
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .orderBy(asc(inventoryBatches.expiryDate), asc(inventoryBatches.id)),
    db
      .select({
        id: inventoryTransactions.id,
        type: inventoryTransactions.type,
        quantityChange: inventoryTransactions.quantityChange,
        note: inventoryTransactions.note,
        createdAt: inventoryTransactions.createdAt,
        productName: products.name,
        batchCode: inventoryBatches.batchCode,
      })
      .from(inventoryTransactions)
      .innerJoin(products, eq(inventoryTransactions.productId, products.id))
      .leftJoin(inventoryBatches, eq(inventoryTransactions.batchId, inventoryBatches.id))
      .orderBy(desc(inventoryTransactions.id))
      .limit(25),
  ]);

  const enrichedBatches = batchRows.map((row) => {
    const daysLeft = Math.ceil((Date.parse(row.expiryDate) - todayTs) / msPerDay);
    const computedStatus: 'good' | 'expiring_soon' | 'expired' | 'empty' =
      row.remaining === 0
        ? 'empty'
        : daysLeft < 0
          ? 'expired'
          : daysLeft <= 15
            ? 'expiring_soon'
            : 'good';
    return { ...row, daysLeft, computedStatus };
  });

  // Tồn kho theo nhóm danh mục
  const catMap = new Map<
    string,
    { skuSet: Set<number>; totalUnits: number; totalValue: number; needsRestock: boolean }
  >();
  for (const p of productRows) {
    const cur = catMap.get(p.categoryName) ?? {
      skuSet: new Set<number>(),
      totalUnits: 0,
      totalValue: 0,
      needsRestock: false,
    };
    cur.skuSet.add(p.id);
    if (p.stock <= p.minStock) cur.needsRestock = true;
    catMap.set(p.categoryName, cur);
  }
  for (const b of enrichedBatches) {
    const cur = catMap.get(b.categoryName);
    if (cur && b.remaining > 0) {
      cur.totalUnits += b.remaining;
      cur.totalValue += b.remaining * b.importPrice;
    }
  }
  const categoryStocks = Array.from(catMap.entries()).map(([categoryName, v]) => ({
    categoryName,
    skuCount: v.skuSet.size,
    totalUnits: v.totalUnits,
    totalValue: v.totalValue,
    needsRestock: v.needsRestock,
  }));

  // Chuỗi biến động Nhập/Xuất theo ngày từ inventory_transactions
  const flowMap = new Map<string, { imported: number; exported: number }>();
  for (const tx of txRows) {
    const day = tx.createdAt.slice(5, 10).split('-').reverse().join('/');
    const cur = flowMap.get(day) ?? { imported: 0, exported: 0 };
    if (tx.quantityChange > 0) cur.imported += tx.quantityChange;
    if (tx.quantityChange < 0) cur.exported += Math.abs(tx.quantityChange);
    flowMap.set(day, cur);
  }
  const flowSeries = Array.from(flowMap.entries())
    .slice(0, 7)
    .reverse()
    .map(([label, v]) => ({ label, ...v }));

  return (
    <WarehouseManager
      activeTab={activeTab}
      batches={enrichedBatches}
      products={productRows}
      transactions={txRows.slice(0, 12)}
      categoryStocks={categoryStocks}
      flowSeries={flowSeries}
    />
  );
}
