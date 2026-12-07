import Link from 'next/link';
import { createProduct } from '@/actions/admin/catalog';
import { CatalogForm } from '@/components/admin/catalog-form';
import { db, categories, products } from '@/db';
import { eq } from 'drizzle-orm';
import { formatVND } from '@/lib/format';

export default async function Page() {
  const options = await db.select().from(categories).orderBy(categories.name);
  const rows = await db.select({ id: products.id, code: products.code, name: products.name, category: categories.name, price: products.price, stock: products.stock })
    .from(products).innerJoin(categories, eq(products.categoryId, categories.id)).orderBy(products.code);
  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Sản phẩm</h1>
        <Link
          href="/admin/categories"
          className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          Quản lý danh mục →
        </Link>
      </div>
      <CatalogForm action={createProduct} title="Tạo sản phẩm">
        <label className="grid gap-1 text-sm font-medium">Mã sản phẩm
          <input className="rounded-lg border border-line p-2" name="code" type="text" required />
        </label>
        <label className="grid gap-1 text-sm font-medium">Tên sản phẩm
          <input className="rounded-lg border border-line p-2" name="name" type="text" required />
        </label>
        <label className="grid gap-1 text-sm font-medium">Đường dẫn (slug)
          <input className="rounded-lg border border-line p-2" name="slug" type="text" required />
        </label>
        <label className="grid gap-1 text-sm font-medium">Danh mục
          <select className="rounded-lg border border-line p-2" name="categoryId" defaultValue="" required>
            <option value="" disabled>Chọn danh mục</option>
            {options.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-medium">Giá bán (₫)
          <input className="rounded-lg border border-line p-2" name="price" type="number" min="1" step="1" required />
        </label>
        <label className="grid gap-1 text-sm font-medium">Đơn vị bán
          <input className="rounded-lg border border-line p-2" name="unit" type="text" required />
        </label>
      </CatalogForm>
      <div className="overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Sản phẩm</caption>
          <thead className="bg-surface"><tr>
            {["Mã","Tên sản phẩm","Danh mục","Giá bán","Tồn kho"].map(title => <th className="p-3" key={title}>{title}</th>)}
          </tr></thead>
          <tbody>{rows.map(row => (
            <tr key={row.id} className="border-t border-line">
              <td className="p-3">{row.code}</td>
              <td className="p-3">{row.name}</td>
              <td className="p-3">{row.category}</td>
              <td className="p-3">{formatVND(row.price)}</td>
              <td className="p-3">{row.stock}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </section>
  );
}
