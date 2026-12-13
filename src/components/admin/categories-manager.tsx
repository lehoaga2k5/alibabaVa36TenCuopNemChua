'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import { createCategory, deleteCategory, updateCategory } from '@/actions/admin/catalog';
import { ArrowLeft, Eye, Pencil, Plus, Search, Trash2, X } from 'lucide-react';

export interface CategoryItemRow {
  id: number;
  code: string;
  name: string;
  slug: string;
  description: string;
  productCount: number;
}

type CategoryModal =
  | { type: 'none' }
  | { type: 'add' }
  | { type: 'detail'; cat: CategoryItemRow }
  | { type: 'edit'; cat: CategoryItemRow }
  | { type: 'delete'; cat: CategoryItemRow };

export function CategoriesManager({ categories }: { categories: CategoryItemRow[] }) {
  const [modal, setModal] = useState<CategoryModal>({ type: 'none' });
  const [search, setSearch] = useState('');

  const [createMsg, createSubmit, createPending] = useActionState(createCategory, '');
  const [updateMsg, updateSubmit, updatePending] = useActionState(updateCategory, '');
  const [deleteMsg, deleteSubmit, deletePending] = useActionState(deleteCategory, '');

  const q = search.trim().toLowerCase();
  const filtered = categories.filter(
    (c) =>
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.code.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q)
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/products"
          className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-line bg-white hover:bg-surface"
          aria-label="Quay lại danh sách sản phẩm"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-3xl font-bold text-ink">Quản lý danh mục</h1>
      </div>

      <div className="bg-white rounded-2xl border border-line/80 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="relative flex-1 min-w-[260px] max-w-xl">
            <Search className="w-4 h-4 text-primary absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm kiếm danh mục..."
              className="w-full rounded-xl border border-line pl-10 pr-3 py-2 text-sm focus:outline-none focus:border-primary"
            />
          </div>

          <button
            type="button"
            onClick={() => setModal({ type: 'add' })}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm danh mục</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-ink-secondary font-semibold border-b border-line">
              <tr>
                <th className="py-3 px-3">Tên</th>
                <th className="py-3 px-3">Mã DM</th>
                <th className="py-3 px-3">Mô tả</th>
                <th className="py-3 px-3 text-center">Sản phẩm</th>
                <th className="py-3 px-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/80">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-surface/40">
                  <td className="py-3.5 px-3 font-semibold text-ink whitespace-nowrap">{c.name}</td>
                  <td className="py-3.5 px-3 font-mono text-xs whitespace-nowrap">{c.code}</td>
                  <td className="py-3.5 px-3 text-ink-secondary max-w-md">{c.description || '—'}</td>
                  <td className="py-3.5 px-3 text-center font-semibold">{c.productCount}</td>
                  <td className="py-3.5 px-3 text-right whitespace-nowrap space-x-1.5">
                    <button
                      type="button"
                      onClick={() => setModal({ type: 'detail', cat: c })}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-line text-xs font-semibold text-primary hover:bg-surface"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Chi tiết</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setModal({ type: 'edit', cat: c })}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-line text-xs font-semibold text-primary hover:bg-surface"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Sửa</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setModal({ type: 'delete', cat: c })}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-danger/30 text-xs font-semibold text-danger hover:bg-danger-soft/40"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Xóa</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Thêm danh mục (607:4438) */}
      {modal.type === 'add' && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-line w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h3 className="text-lg font-bold text-ink">Thêm danh mục mới</h3>
              <button
                type="button"
                onClick={() => setModal({ type: 'none' })}
                className="p-1 rounded-lg hover:bg-surface"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form action={createSubmit} className="space-y-3">
              <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                Mã danh mục *
                <input
                  name="code"
                  required
                  placeholder="VD: DM004"
                  className="rounded-xl border border-line px-3 py-2 text-sm font-normal uppercase"
                />
              </label>
              <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                Tên danh mục *
                <input
                  name="name"
                  required
                  placeholder="Nhập tên danh mục"
                  className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                />
              </label>
              <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                Đường dẫn (slug) *
                <input
                  name="slug"
                  required
                  placeholder="vd: do-uong-xu-thanh"
                  className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                />
              </label>
              <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                Mô tả về danh mục
                <textarea
                  name="description"
                  rows={3}
                  placeholder="Nhập mô tả danh mục"
                  className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                />
              </label>
              {createMsg && (
                <p role="status" className="text-sm font-medium text-primary">
                  {createMsg}
                </p>
              )}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModal({ type: 'none' })}
                  className="px-4 py-2 rounded-xl border border-line text-sm font-semibold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={createPending}
                  className="px-5 py-2 rounded-xl bg-primary text-white text-sm font-semibold"
                >
                  {createPending ? 'Đang lưu…' : 'Thêm danh mục'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Chi tiết danh mục (688:6073) */}
      {modal.type === 'detail' && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-line w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h3 className="text-lg font-bold text-ink">Thông tin danh mục</h3>
              <button
                type="button"
                onClick={() => setModal({ type: 'none' })}
                className="p-1 rounded-lg hover:bg-surface"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2 text-sm">
              <div>
                <span className="text-muted">Tên danh mục:</span>{' '}
                <strong>{modal.cat.name}</strong>
              </div>
              <div>
                <span className="text-muted">Mã danh mục:</span>{' '}
                <strong className="font-mono">{modal.cat.code}</strong>
              </div>
              <div>
                <span className="text-muted">Số sản phẩm:</span>{' '}
                <strong>{modal.cat.productCount}</strong>
              </div>
              <div>
                <span className="text-muted">Mô tả:</span>{' '}
                <span>{modal.cat.description || '—'}</span>
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setModal({ type: 'none' })}
                className="px-5 py-2 rounded-xl bg-primary text-white text-sm font-semibold"
              >
                Hoàn tất
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Sửa danh mục (685:5877) */}
      {modal.type === 'edit' && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-line w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h3 className="text-lg font-bold text-ink">Sửa danh mục · {modal.cat.code}</h3>
              <button
                type="button"
                onClick={() => setModal({ type: 'none' })}
                className="p-1 rounded-lg hover:bg-surface"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form action={updateSubmit} className="space-y-3">
              <input type="hidden" name="id" value={modal.cat.id} />
              <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                Tên danh mục *
                <input
                  name="name"
                  required
                  defaultValue={modal.cat.name}
                  className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                />
              </label>
              <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                Mô tả về danh mục
                <textarea
                  name="description"
                  rows={3}
                  defaultValue={modal.cat.description}
                  className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                />
              </label>
              {updateMsg && (
                <p role="status" className="text-sm font-medium text-primary">
                  {updateMsg}
                </p>
              )}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModal({ type: 'none' })}
                  className="px-4 py-2 rounded-xl border border-line text-sm font-semibold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={updatePending}
                  className="px-5 py-2 rounded-xl bg-primary text-white text-sm font-semibold"
                >
                  {updatePending ? 'Đang lưu…' : 'Lưu thay đổi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Xóa danh mục (714:5457) */}
      {modal.type === 'delete' && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-line w-full max-w-md p-6 space-y-4">
            <h3 className="text-lg font-bold text-ink">Bạn có muốn xóa danh mục này không?</h3>
            <p className="text-sm text-ink-secondary">
              Danh mục: <strong>{modal.cat.name}</strong> ({modal.cat.code}).
            </p>
            {deleteMsg && (
              <p role="status" className="text-sm font-medium text-primary">
                {deleteMsg}
              </p>
            )}
            <form action={deleteSubmit} className="flex justify-end gap-3 pt-2">
              <input type="hidden" name="id" value={modal.cat.id} />
              <button
                type="button"
                onClick={() => setModal({ type: 'none' })}
                className="px-4 py-2 rounded-xl border border-line text-sm font-semibold"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={deletePending}
                className="px-4 py-2 rounded-xl bg-danger text-white text-sm font-semibold"
              >
                {deletePending ? 'Đang xóa…' : 'Xác nhận xóa'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
