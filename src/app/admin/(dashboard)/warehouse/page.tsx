import { receiveBatch } from '@/actions/admin/catalog';
import { CatalogForm } from '@/components/admin/catalog-form';
import { db, inventoryBatches, products } from '@/db';
import { eq } from 'drizzle-orm';
import { formatDateVN } from '@/lib/format';

export default async function Page() {
  const options = await db.select().from(products).orderBy(products.name);
  const rows = await db.select({ id: inventoryBatches.id, code: inventoryBatches.batchCode, product: products.name, imported: inventoryBatches.importedAt, expiry: inventoryBatches.expiryDate, remaining: inventoryBatches.quantityRemaining })
    .from(inventoryBatches).innerJoin(products, eq(inventoryBatches.productId, products.id)).orderBy(inventoryBatches.expiryDate);
  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-bold">Kho hàng</h1>
      <CatalogForm action={receiveBatch} title="Nhập lô">
        <label className="grid gap-1 text-sm font-medium">Mã lô
          <input className="rounded-lg border border-line p-2" name="batchCode" type="text" required />
        </label>
        <label className="grid gap-1 text-sm font-medium">Sản phẩm
          <select className="rounded-lg border border-line p-2" name="productId" defaultValue="" required>
            <option value="" disabled>Chọn sản phẩm</option>
            {options.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-medium">Số lượng nhập
          <input className="rounded-lg border border-line p-2" name="quantity" type="number" min="1" step="1" required />
        </label>
        <label className="grid gap-1 text-sm font-medium">Giá nhập (₫)
          <input className="rounded-lg border border-line p-2" name="importPrice" type="number" min="1" step="1" required />
        </label>
        <label className="grid gap-1 text-sm font-medium">Ngày nhập
          <input className="rounded-lg border border-line p-2" name="importedAt" type="date" required />
        </label>
        <label className="grid gap-1 text-sm font-medium">Hạn sử dụng
          <input className="rounded-lg border border-line p-2" name="expiryDate" type="date" required />
        </label>
      </CatalogForm>
      <div className="overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Kho hàng</caption>
          <thead className="bg-surface"><tr>
            {["Mã lô","Sản phẩm","Ngày nhập","Hạn sử dụng","Còn lại"].map(title => <th className="p-3" key={title}>{title}</th>)}
          </tr></thead>
          <tbody>{rows.map(row => (
            <tr key={row.id} className="border-t border-line">
              <td className="p-3">{row.code}</td>
              <td className="p-3">{row.product}</td>
              <td className="p-3">{formatDateVN(row.imported)}</td>
              <td className="p-3">{formatDateVN(row.expiry)}</td>
              <td className="p-3">{row.remaining}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </section>
  );
}
