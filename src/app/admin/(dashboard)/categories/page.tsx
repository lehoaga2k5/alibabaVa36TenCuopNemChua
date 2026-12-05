import { createCategory } from '@/actions/admin/catalog';
import { CatalogForm } from '@/components/admin/catalog-form';
import { db, categories } from '@/db';


export default async function Page() {
  const rows = await db.select().from(categories).orderBy(categories.code);
  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-bold">Danh mục sản phẩm</h1>
      <CatalogForm action={createCategory} title="Tạo danh mục">
        <label className="grid gap-1 text-sm font-medium">Mã danh mục
          <input className="rounded-lg border border-line p-2" name="code" type="text" required />
        </label>
        <label className="grid gap-1 text-sm font-medium">Tên danh mục
          <input className="rounded-lg border border-line p-2" name="name" type="text" required />
        </label>
        <label className="grid gap-1 text-sm font-medium">Đường dẫn (slug)
          <input className="rounded-lg border border-line p-2" name="slug" type="text" required />
        </label>
      </CatalogForm>
      <div className="overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Danh mục sản phẩm</caption>
          <thead className="bg-surface"><tr>
            {["Mã","Tên danh mục","Đường dẫn"].map(title => <th className="p-3" key={title}>{title}</th>)}
          </tr></thead>
          <tbody>{rows.map(row => (
            <tr key={row.id} className="border-t border-line">
              <td className="p-3">{row.code}</td>
              <td className="p-3">{row.name}</td>
              <td className="p-3">{row.slug}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </section>
  );
}
