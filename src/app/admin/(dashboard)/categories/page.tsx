/**
 * 🛠️ THÀNH VIÊN A — QUẢN LÝ DANH MỤC SẢN PHẨM
 * Figma Nodes: 681:5683 (Danh sách), 607:4438 (Thêm), 688:6073 (Chi tiết)
 */

import { asc } from 'drizzle-orm';
import { CategoriesManager } from '@/components/admin/categories-manager';
import { categories, db, products } from '@/db';

export const dynamic = 'force-dynamic';

export default async function AdminCategoriesPage() {
  const [catRows, prodRows] = await Promise.all([
    db.select().from(categories).orderBy(asc(categories.code)),
    db.select({ categoryId: products.categoryId }).from(products),
  ]);

  const countMap = new Map<number, number>();
  for (const p of prodRows) {
    countMap.set(p.categoryId, (countMap.get(p.categoryId) ?? 0) + 1);
  }

  const enriched = catRows.map((c) => ({
    ...c,
    productCount: countMap.get(c.id) ?? 0,
  }));

  return <CategoriesManager categories={enriched} />;
}
