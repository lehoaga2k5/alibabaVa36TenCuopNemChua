/**
 * 🛠️ THÀNH VIÊN A — QUẢN LÝ SẢN PHẨM ADMIN
 * Figma Nodes: 417:2926 (Danh sách), 564:5186 (Thêm), 564:5385 (Sửa), 571:3869 (Chi tiết)
 */

import { asc, eq } from 'drizzle-orm';
import { ProductsManager } from '@/components/admin/products-manager';
import { categories, db, products } from '@/db';

export const dynamic = 'force-dynamic';

export default async function AdminProductsPage() {
  const [categoryList, productRows] = await Promise.all([
    db.select({ id: categories.id, name: categories.name }).from(categories).orderBy(asc(categories.name)),
    db
      .select({
        id: products.id,
        code: products.code,
        name: products.name,
        slug: products.slug,
        categoryId: products.categoryId,
        categoryName: categories.name,
        price: products.price,
        unit: products.unit,
        stock: products.stock,
        status: products.status,
        description: products.description,
        imageUrl: products.imageUrl,
        createdAt: products.createdAt,
        updatedAt: products.updatedAt,
      })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .orderBy(asc(products.code)),
  ]);

  return <ProductsManager products={productRows} categories={categoryList} />;
}
