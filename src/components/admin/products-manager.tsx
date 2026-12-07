'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import { createProduct, deleteProduct, updateProduct } from '@/actions/admin/catalog';
import { formatDateVN, formatVND } from '@/lib/format';
import { ArrowRight, Eye, ImagePlus, Pencil, Plus, Search, Store, Trash2, X } from 'lucide-react';

export interface ProductRowItem {
  id: number;
  code: string;
  name: string;
  slug: string;
  categoryId: number;
  categoryName: string;
  price: number;
  unit: string;
  stock: number;
  status: 'active' | 'inactive';
  description: string;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryOption {
  id: number;
  name: string;
}

type ModalState =
  | { type: 'none' }
  | { type: 'add' }
  | { type: 'detail'; product: ProductRowItem }
  | { type: 'edit'; product: ProductRowItem }
  | { type: 'delete'; product: ProductRowItem };

export function ProductsManager({
  products,
  categories,
}: {
  products: ProductRowItem[];
  categories: CategoryOption[];
}) {
  const [modal, setModal] = useState<ModalState>({ type: 'none' });
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  const [createMsg, createSubmit, createPending] = useActionState(createProduct, '');
  const [updateMsg, updateSubmit, updatePending] = useActionState(updateProduct, '');
  const [deleteMsg, deleteSubmit, deletePending] = useActionState(deleteProduct, '');

  const q = search.trim().toLowerCase();
  const filtered = products.filter((p) => {
    if (catFilter !== 'all' && String(p.categoryId) !== catFilter) return false;
    if (statusFilter !== 'all' && p.status !== statusFilter) return false;
    if (!q) return true;
    return p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-bold text-ink">Sản phẩm</h1>

      {/* Thanh tiêu đề Danh sách sản phẩm + 2 nút CTA chuẩn Figma 417:2926 */}
      <div className="bg-white rounded-2xl border border-line/80 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Store className="w-6 h-6 text-primary" />
            <h2 className="text-xl font-bold text-ink">Danh sách sản phẩm</h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/admin/categories"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              <span>Quản lý danh mục</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={() => setModal({ type: 'add' })}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm sản phẩm</span>
            </button>
          </div>
        </div>

        {/* Thanh tìm kiếm & 2 dropdown lọc chuẩn Figma 417:2926 */}
        <div className="grid gap-3 md:grid-cols-[1fr_200px_200px]">
          <div className="relative">
            <Search className="w-4 h-4 text-primary absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm kiếm sản phẩm theo tên hoặc mã..."
              className="w-full rounded-xl border border-line pl-10 pr-3 py-2 text-sm focus:outline-none focus:border-primary"
            />
          </div>

          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="rounded-xl border border-line bg-white px-3 py-2 text-sm"
            aria-label="Lọc theo danh mục"
          >
            <option value="all">Danh mục: Tất cả</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                Danh mục: {c.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')}
            className="rounded-xl border border-line bg-white px-3 py-2 text-sm"
            aria-label="Lọc theo trạng thái"
          >
            <option value="all">Trạng thái: Tất cả</option>
            <option value="active">Đang bán</option>
            <option value="inactive">Ngừng bán</option>
          </select>
        </div>

        {/* Bảng sản phẩm chuẩn Figma 417:2926 */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-ink-secondary font-semibold border-b border-line">
              <tr>
                <th className="py-3 px-3">Hình ảnh</th>
                <th className="py-3 px-3">Sản phẩm</th>
                <th className="py-3 px-3">Danh mục</th>
                <th className="py-3 px-3">Giá</th>
                <th className="py-3 px-3">Đơn vị</th>
                <th className="py-3 px-3">Tồn kho</th>
                <th className="py-3 px-3">Trạng thái</th>
                <th className="py-3 px-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/80">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-muted">
                    Không có sản phẩm nào phù hợp bộ lọc.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-surface/40">
                    <td className="py-3.5 px-3">
                      <img
                        src={
                          p.imageUrl ||
                          'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=200&q=60'
                        }
                        alt={p.name}
                        className="w-16 h-12 rounded-xl object-cover border border-line/70 bg-surface"
                      />
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="font-semibold text-ink">{p.name}</div>
                      <div className="text-xs text-muted">Mã: {p.code}</div>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">{p.categoryName}</td>
                    <td className="py-3.5 px-3 font-semibold whitespace-nowrap">
                      {formatVND(p.price)}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">{p.unit}</td>
                    <td className="py-3.5 px-3 font-semibold whitespace-nowrap">{p.stock}</td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          p.status === 'active'
                            ? 'bg-primary-soft/60 text-primary'
                            : 'bg-surface text-muted'
                        }`}
                      >
                        {p.status === 'active' ? 'Đang bán' : 'Ngừng bán'}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-right whitespace-nowrap space-x-1.5">
                      <button
                        type="button"
                        onClick={() => setModal({ type: 'detail', product: p })}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-line text-xs font-semibold text-primary hover:bg-surface"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Chi tiết</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setModal({ type: 'edit', product: p })}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-line text-xs font-semibold text-primary hover:bg-surface"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Sửa</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setModal({ type: 'delete', product: p })}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-danger/30 text-xs font-semibold text-danger hover:bg-danger-soft/40"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Xóa</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL THÊM SẢN PHẨM (Chuẩn Figma 564:5186) */}
      {modal.type === 'add' && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-line w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h3 className="text-xl font-bold text-ink">Thêm sản phẩm</h3>
              <button
                type="button"
                onClick={() => setModal({ type: 'none' })}
                className="p-1.5 rounded-lg hover:bg-surface"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form action={createSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-5">
                <div className="space-y-3">
                  <div className="text-sm font-bold text-ink">Thông tin sản phẩm</div>
                  <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                    Mã sản phẩm *
                    <input
                      name="code"
                      required
                      placeholder="VD: NC010"
                      className="rounded-xl border border-line px-3 py-2 text-sm font-normal uppercase"
                    />
                  </label>
                  <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                    Tên sản phẩm *
                    <input
                      name="name"
                      required
                      placeholder="Nhập tên sản phẩm"
                      className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                    />
                  </label>
                  <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                    Đường dẫn (slug) *
                    <input
                      name="slug"
                      required
                      placeholder="vd: nem-chua-thanh-hoa-dac-biet"
                      className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                      Danh mục *
                      <select
                        name="categoryId"
                        defaultValue=""
                        required
                        className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                      >
                        <option value="" disabled>
                          Chọn danh mục
                        </option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                      Giá bán (₫) *
                      <input
                        name="price"
                        type="number"
                        min="1"
                        required
                        placeholder="Nhập giá bán"
                        className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                      />
                    </label>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                      Đơn vị tính *
                      <input
                        name="unit"
                        required
                        defaultValue="Cọc"
                        placeholder="Cọc / Cây / Hộp..."
                        className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                      />
                    </label>
                    <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                      Trạng thái
                      <select
                        name="status"
                        defaultValue="active"
                        className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                      >
                        <option value="active">Đang bán</option>
                        <option value="inactive">Ngừng bán</option>
                      </select>
                    </label>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="text-sm font-bold text-ink">Hình ảnh &amp; Mô tả</div>
                  <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-line p-5 text-center cursor-pointer hover:border-primary">
                    <ImagePlus className="w-8 h-8 text-primary mb-2" />
                    <span className="text-xs font-semibold text-ink">
                      Kéo, thả hoặc chọn ảnh từ máy
                    </span>
                    <span className="text-[11px] text-muted mt-0.5">
                      PNG, JPG, WEBP · Tối đa 5MB
                    </span>
                    <input
                      type="file"
                      name="imageFile"
                      accept="image/png,image/jpeg,image/webp"
                      className="mt-2 text-xs w-full"
                    />
                  </label>
                  <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                    Hoặc dán link ảnh URL
                    <input
                      name="imageUrl"
                      placeholder="https://..."
                      className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                    />
                  </label>
                  <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                    Mô tả sản phẩm
                    <textarea
                      name="description"
                      rows={4}
                      placeholder="Nhập mô tả thành phần, hương vị sản phẩm..."
                      className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                    />
                  </label>
                </div>
              </div>

              {createMsg && (
                <p role="status" className="text-sm font-medium text-primary">
                  {createMsg}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-3 border-t border-line">
                <button
                  type="button"
                  onClick={() => setModal({ type: 'none' })}
                  className="px-5 py-2 rounded-xl border border-line text-sm font-semibold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={createPending}
                  className="px-5 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-hover disabled:opacity-50"
                >
                  {createPending ? 'Đang lưu…' : 'Thêm sản phẩm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL CHI TIẾT SẢN PHẨM (Chuẩn Figma 571:3869) */}
      {modal.type === 'detail' && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-line w-full max-w-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h3 className="text-xl font-bold text-ink">Chi tiết sản phẩm</h3>
              <button
                type="button"
                onClick={() => setModal({ type: 'none' })}
                className="p-1.5 rounded-lg hover:bg-surface"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid sm:grid-cols-[180px_1fr] gap-5">
              <img
                src={modal.product.imageUrl}
                alt={modal.product.name}
                className="w-full h-40 rounded-2xl object-cover border border-line"
              />
              <div className="space-y-2 text-sm">
                <div className="text-xl font-bold text-ink">{modal.product.name}</div>
                <div className="text-xs text-muted">
                  Mã: <strong>{modal.product.code}</strong> · Danh mục:{' '}
                  <strong>{modal.product.categoryName}</strong>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-2">
                  <div className="rounded-xl bg-surface p-2.5">
                    <div className="text-[11px] text-muted">Giá bán</div>
                    <div className="font-bold text-primary">{formatVND(modal.product.price)}</div>
                  </div>
                  <div className="rounded-xl bg-surface p-2.5">
                    <div className="text-[11px] text-muted">Tồn kho</div>
                    <div className="font-bold">
                      {modal.product.stock} {modal.product.unit}
                    </div>
                  </div>
                  <div className="rounded-xl bg-surface p-2.5">
                    <div className="text-[11px] text-muted">Trạng thái</div>
                    <div className="font-bold">
                      {modal.product.status === 'active' ? 'Đang bán' : 'Ngừng bán'}
                    </div>
                  </div>
                </div>
                <p className="text-xs text-ink-secondary pt-2 leading-relaxed">
                  {modal.product.description || 'Chưa có mô tả chi tiết.'}
                </p>
                <div className="text-[11px] text-muted pt-1">
                  Ngày tạo: {formatDateVN(modal.product.createdAt)} · Cập nhật:{' '}
                  {formatDateVN(modal.product.updatedAt)}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-line">
              <button
                type="button"
                onClick={() => setModal({ type: 'edit', product: modal.product })}
                className="px-4 py-2 rounded-xl border border-line text-sm font-semibold hover:bg-surface"
              >
                Sửa
              </button>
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

      {/* MODAL SỬA SẢN PHẨM (Chuẩn Figma 564:5385) */}
      {modal.type === 'edit' && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-line w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h3 className="text-xl font-bold text-ink">
                Chỉnh sửa sản phẩm · {modal.product.code}
              </h3>
              <button
                type="button"
                onClick={() => setModal({ type: 'none' })}
                className="p-1.5 rounded-lg hover:bg-surface"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form action={updateSubmit} className="space-y-4">
              <input type="hidden" name="id" value={modal.product.id} />
              <div className="grid sm:grid-cols-2 gap-3">
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary sm:col-span-2">
                  Tên sản phẩm *
                  <input
                    name="name"
                    required
                    defaultValue={modal.product.name}
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                  />
                </label>
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                  Danh mục *
                  <select
                    name="categoryId"
                    defaultValue={modal.product.categoryId}
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                  Giá bán (₫) *
                  <input
                    name="price"
                    type="number"
                    min="1"
                    required
                    defaultValue={modal.product.price}
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                  />
                </label>
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                  Đơn vị tính *
                  <input
                    name="unit"
                    required
                    defaultValue={modal.product.unit}
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                  />
                </label>
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                  Trạng thái
                  <select
                    name="status"
                    defaultValue={modal.product.status}
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                  >
                    <option value="active">Đang bán</option>
                    <option value="inactive">Ngừng bán</option>
                  </select>
                </label>
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary sm:col-span-2">
                  Đổi ảnh mới (tùy chọn)
                  <input
                    type="file"
                    name="imageFile"
                    accept="image/png,image/jpeg,image/webp"
                    className="rounded-xl border border-line px-3 py-2 text-xs font-normal"
                  />
                </label>
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary sm:col-span-2">
                  Mô tả sản phẩm
                  <textarea
                    name="description"
                    rows={3}
                    defaultValue={modal.product.description}
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                  />
                </label>
              </div>

              {updateMsg && (
                <p role="status" className="text-sm font-medium text-primary">
                  {updateMsg}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-3 border-t border-line">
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
                  className="px-5 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-hover disabled:opacity-50"
                >
                  {updatePending ? 'Đang lưu…' : 'Lưu thay đổi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL XÓA SẢN PHẨM (Chuẩn Figma 606:4164) */}
      {modal.type === 'delete' && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-line w-full max-w-md p-6 space-y-4">
            <h3 className="text-lg font-bold text-ink">Bạn có muốn xóa sản phẩm này không?</h3>
            <p className="text-sm text-ink-secondary">
              Sản phẩm: <strong>{modal.product.name}</strong> ({modal.product.code}). Nếu sản phẩm
              đã có đơn hàng hoặc lô kho, hệ thống sẽ tự động chuyển sang trạng thái{' '}
              <strong>Ngừng bán</strong> để giữ toàn vẹn lịch sử.
            </p>
            {deleteMsg && (
              <p role="status" className="text-sm font-medium text-primary">
                {deleteMsg}
              </p>
            )}
            <form action={deleteSubmit} className="flex justify-end gap-3 pt-2">
              <input type="hidden" name="id" value={modal.product.id} />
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
                className="px-4 py-2 rounded-xl bg-danger text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50"
              >
                {deletePending ? 'Đang xử lý…' : 'Xác nhận xóa'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
