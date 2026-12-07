'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import { adjustBatchStock, receiveBatch } from '@/actions/admin/catalog';
import { formatDateTimeVN, formatDateVN, formatVND } from '@/lib/format';
import { Plus, Search, X } from 'lucide-react';

export type WarehouseTab = 'overview' | 'adjust' | 'batches';

export interface WarehouseBatchRow {
  id: number;
  code: string;
  productId: number;
  productName: string;
  categoryName: string;
  unit: string;
  importedAt: string;
  expiryDate: string;
  initial: number;
  remaining: number;
  importPrice: number;
  daysLeft: number;
  computedStatus: 'good' | 'expiring_soon' | 'expired' | 'empty';
}

export interface WarehouseProductOption {
  id: number;
  name: string;
  unit: string;
  stock: number;
  minStock: number;
  categoryName: string;
}

export interface WarehouseTxRow {
  id: number;
  type: 'import' | 'export' | 'adjust';
  quantityChange: number;
  note: string | null;
  createdAt: string;
  productName: string;
  batchCode: string | null;
}

export interface CategoryStockRow {
  categoryName: string;
  skuCount: number;
  totalUnits: number;
  totalValue: number;
  needsRestock: boolean;
}

export interface DailyFlowPoint {
  label: string;
  imported: number;
  exported: number;
}

export function WarehouseManager({
  activeTab,
  batches,
  products,
  transactions,
  categoryStocks,
  flowSeries,
}: {
  activeTab: WarehouseTab;
  batches: WarehouseBatchRow[];
  products: WarehouseProductOption[];
  transactions: WarehouseTxRow[];
  categoryStocks: CategoryStockRow[];
  flowSeries: DailyFlowPoint[];
}) {
  const [receiveMsg, receiveSubmit, receivePending] = useActionState(receiveBatch, '');
  const [adjustMsg, adjustSubmit, adjustPending] = useActionState(adjustBatchStock, '');

  const [adjustMode, setAdjustMode] = useState<'import' | 'export' | 'adjust'>('import');
  const [selectedProdId, setSelectedProdId] = useState<number>(products[0]?.id ?? 0);
  const [searchBatch, setSearchBatch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [detailBatch, setDetailBatch] = useState<WarehouseBatchRow | null>(null);
  const [showAddBatchModal, setShowAddBatchModal] = useState(false);

  const activeBatches = batches.filter((b) => b.remaining > 0);
  const expiringOrExpired = activeBatches.filter(
    (b) => b.computedStatus === 'expiring_soon' || b.computedStatus === 'expired'
  );
  const emptyBatches = batches.filter((b) => b.remaining === 0);
  const totalRemainingUnits = activeBatches.reduce((sum, b) => sum + b.remaining, 0);
  const totalValue = activeBatches.reduce((sum, b) => sum + b.remaining * b.importPrice, 0);

  const maxFlow = Math.max(
    ...flowSeries.flatMap((p) => [p.imported, p.exported]),
    10
  );

  const selectedProduct = products.find((p) => p.id === selectedProdId) ?? products[0];

  const categoriesUnique = Array.from(new Set(batches.map((b) => b.categoryName)));
  const q = searchBatch.trim().toLowerCase();
  const filteredBatches = batches.filter((b) => {
    if (catFilter !== 'all' && b.categoryName !== catFilter) return false;
    if (statusFilter !== 'all' && b.computedStatus !== statusFilter) return false;
    if (!q) return true;
    return b.productName.toLowerCase().includes(q) || b.code.toLowerCase().includes(q);
  });

  const pageHeading =
    activeTab === 'overview'
      ? 'Tổng quan kho'
      : activeTab === 'adjust'
        ? 'Điều chỉnh kho'
        : 'Quản lý lô sản phẩm';

  const statusBadge = (b: WarehouseBatchRow) => {
    if (b.computedStatus === 'empty') {
      return { label: 'Đã hết', cls: 'bg-surface text-muted' };
    }
    if (b.computedStatus === 'expired') {
      return { label: 'Đã hết hạn', cls: 'bg-danger-soft text-danger-dark' };
    }
    if (b.computedStatus === 'expiring_soon') {
      return {
        label: b.daysLeft === 0 ? 'Hết hạn hôm nay' : `Sắp hết hạn (${b.daysLeft} ngày)`,
        cls: b.daysLeft <= 2 ? 'bg-danger-soft text-danger-dark' : 'bg-warning-soft text-[#7A6200]',
      };
    }
    return { label: 'Còn tốt', cls: 'bg-primary-soft/75 text-primary' };
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-ink">{pageHeading}</h1>
          <p className="text-sm text-muted mt-1">
            Theo dõi mã lô, hạn sử dụng và xuất kho theo nguyên tắc FEFO
          </p>
        </div>

        {activeTab === 'batches' && (
          <button
            type="button"
            onClick={() => setShowAddBatchModal(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm lô hàng</span>
          </button>
        )}
      </div>

      {/* Segmented 3-Tab Bar chuẩn Figma */}
      <div className="bg-white rounded-2xl border border-line/80 p-1.5 grid grid-cols-3 gap-1.5">
        <Link
          href="/admin/warehouse?tab=overview"
          className={
            activeTab === 'overview'
              ? 'py-2 rounded-xl bg-primary-soft/75 text-primary text-sm font-semibold text-center'
              : 'py-2 rounded-xl text-ink-secondary text-sm font-medium text-center hover:bg-surface'
          }
        >
          Tổng quan kho
        </Link>
        <Link
          href="/admin/warehouse?tab=adjust"
          className={
            activeTab === 'adjust'
              ? 'py-2 rounded-xl bg-primary-soft/75 text-primary text-sm font-semibold text-center'
              : 'py-2 rounded-xl text-ink-secondary text-sm font-medium text-center hover:bg-surface'
          }
        >
          Điều chỉnh kho
        </Link>
        <Link
          href="/admin/warehouse?tab=batches"
          className={
            activeTab === 'batches'
              ? 'py-2 rounded-xl bg-primary-soft/75 text-primary text-sm font-semibold text-center'
              : 'py-2 rounded-xl text-ink-secondary text-sm font-medium text-center hover:bg-surface'
          }
        >
          Quản lý lô hàng
        </Link>
      </div>

      {/* TAB 1: TỔNG QUAN KHO (841:13049) */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-line/80 p-5">
              <div className="text-sm font-medium text-ink-secondary">Tổng sản phẩm</div>
              <div className="text-2xl font-bold text-primary mt-2">{products.length} SKU</div>
              <div className="text-xs text-muted mt-1">Đang quản lý</div>
            </div>
            <div className="bg-white rounded-2xl border border-line/80 p-5">
              <div className="text-sm font-medium text-ink-secondary">Tổng số lô hàng</div>
              <div className="text-2xl font-bold text-primary mt-2">{activeBatches.length} lô</div>
              <div className="text-xs text-muted mt-1">Đang lưu kho</div>
            </div>
            <div className="bg-white rounded-2xl border border-line/80 p-5">
              <div className="text-sm font-medium text-ink-secondary">Sắp hết hạn</div>
              <div className="text-2xl font-bold text-primary mt-2">
                {expiringOrExpired.length} lô
              </div>
              <div className="text-xs text-muted mt-1">Trong 15 ngày tới</div>
            </div>
            <div className="bg-white rounded-2xl border border-line/80 p-5">
              <div className="text-sm font-medium text-ink-secondary">Giá trị tồn kho</div>
              <div className="text-2xl font-bold text-primary mt-2">{formatVND(totalValue)}</div>
              <div className="text-xs text-muted mt-1">Theo giá nhập</div>
            </div>
          </div>

          {/* Biểu đồ Nhập/Xuất + Cảnh báo hạn sử dụng */}
          <div className="grid lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 bg-white rounded-2xl border border-line/80 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-ink">Biến động tồn kho</h2>
                  <p className="text-xs text-muted">Nhập và xuất gần đây</p>
                </div>
                <div className="flex items-center gap-4 text-xs font-medium">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-primary" /> Nhập
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-secondary-soft" /> Xuất
                  </span>
                </div>
              </div>

              <div className="flex items-end justify-around gap-3 pt-6 min-h-[190px] border-t border-line/70">
                {flowSeries.map((pt) => {
                  const inH = pt.imported > 0 ? Math.max(16, Math.round((pt.imported / maxFlow) * 125)) : 4;
                  const outH = pt.exported > 0 ? Math.max(16, Math.round((pt.exported / maxFlow) * 125)) : 4;
                  return (
                    <div key={pt.label} className="flex flex-col items-center gap-2">
                      <div className="flex items-end gap-1.5">
                        <div
                          className="w-6 rounded-t-md bg-primary"
                          style={{ height: `${inH}px` }}
                          title={`Nhập: ${pt.imported}`}
                        />
                        <div
                          className="w-6 rounded-t-md bg-secondary-soft"
                          style={{ height: `${outH}px` }}
                          title={`Xuất: ${pt.exported}`}
                        />
                      </div>
                      <span className="text-xs text-muted">{pt.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-line/80 p-6 space-y-3">
              <div>
                <h2 className="text-lg font-bold text-ink">Cảnh báo hạn sử dụng</h2>
                <p className="text-xs text-muted">Các lô cần ưu tiên xử lý</p>
              </div>
              <div className="divide-y divide-line/70">
                {expiringOrExpired.length === 0 ? (
                  <p className="text-sm text-muted py-6">Chưa có lô nào sắp hết hạn.</p>
                ) : (
                  expiringOrExpired.slice(0, 5).map((b) => (
                    <div key={b.id} className="py-2.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-ink truncate">
                          {b.productName}
                        </div>
                        <div className="text-xs text-muted font-mono">{b.code}</div>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                          b.daysLeft <= 2
                            ? 'bg-danger-soft text-danger-dark'
                            : 'bg-warning-soft text-[#7A6200]'
                        }`}
                      >
                        {b.daysLeft < 0
                          ? `Hết hạn ${Math.abs(b.daysLeft)}d`
                          : b.daysLeft === 0
                            ? 'Hôm nay'
                            : `Còn ${b.daysLeft} ngày`}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Tồn kho theo nhóm sản phẩm */}
          <div className="bg-white rounded-2xl border border-line/80 p-6 space-y-4 overflow-x-auto">
            <h2 className="text-lg font-bold text-ink">Tồn kho theo nhóm sản phẩm</h2>
            <table className="w-full text-sm text-left">
              <thead className="text-ink-secondary font-semibold border-b border-line">
                <tr>
                  <th className="py-2.5 px-3">Danh mục</th>
                  <th className="py-2.5 px-3 text-center">Số sản phẩm</th>
                  <th className="py-2.5 px-3 text-center">Số lượng tồn</th>
                  <th className="py-2.5 px-3 text-right">Giá trị tồn</th>
                  <th className="py-2.5 px-3 text-right">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/70">
                {categoryStocks.map((row) => (
                  <tr key={row.categoryName}>
                    <td className="py-3 px-3 font-semibold text-ink">{row.categoryName}</td>
                    <td className="py-3 px-3 text-center">{row.skuCount} SKU</td>
                    <td className="py-3 px-3 text-center font-medium">{row.totalUnits}</td>
                    <td className="py-3 px-3 text-right font-semibold">
                      {formatVND(row.totalValue)}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <span
                        className={`inline-block px-3 py-0.5 rounded-full text-xs font-semibold ${
                          row.needsRestock
                            ? 'bg-warning-soft text-[#7A6200]'
                            : 'bg-primary-soft/75 text-primary'
                        }`}
                      >
                        {row.needsRestock ? 'Cần nhập' : 'Ổn định'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: ĐIỀU CHỈNH KHO (841:13044) */}
      {activeTab === 'adjust' && (
        <div className="space-y-5">
          <div className="grid lg:grid-cols-3 gap-5 items-start">
            {/* Phiếu nhập / xuất / điều chỉnh */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-line/80 p-6 space-y-5">
              <div>
                <h2 className="text-lg font-bold text-ink">Thông tin phiếu kho</h2>
                <p className="text-xs text-muted">
                  Chọn loại giao dịch (Nhập kho, Xuất kho hoặc Điều chỉnh kiểm kê)
                </p>
              </div>

              <div className="grid grid-cols-3 rounded-xl bg-surface p-1 gap-1">
                <button
                  type="button"
                  onClick={() => setAdjustMode('import')}
                  className={`py-2 rounded-lg text-sm font-semibold transition-colors ${
                    adjustMode === 'import'
                      ? 'bg-primary-soft/80 text-primary'
                      : 'text-ink-secondary hover:bg-white/60'
                  }`}
                >
                  Nhập kho
                </button>
                <button
                  type="button"
                  onClick={() => setAdjustMode('export')}
                  className={`py-2 rounded-lg text-sm font-semibold transition-colors ${
                    adjustMode === 'export'
                      ? 'bg-primary-soft/80 text-primary'
                      : 'text-ink-secondary hover:bg-white/60'
                  }`}
                >
                  Xuất kho
                </button>
                <button
                  type="button"
                  onClick={() => setAdjustMode('adjust')}
                  className={`py-2 rounded-lg text-sm font-semibold transition-colors ${
                    adjustMode === 'adjust'
                      ? 'bg-primary-soft/80 text-primary'
                      : 'text-ink-secondary hover:bg-white/60'
                  }`}
                >
                  Điều chỉnh
                </button>
              </div>

              {adjustMode === 'import' ? (
                <form action={receiveSubmit} className="grid gap-4 sm:grid-cols-2">
                  <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                    Sản phẩm *
                    <select
                      name="productId"
                      value={selectedProdId}
                      onChange={(e) => setSelectedProdId(Number(e.target.value))}
                      required
                      className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                    Mã lô sản phẩm *
                    <input
                      name="batchCode"
                      required
                      placeholder="VD: NC36-2612C"
                      className="rounded-xl border border-line px-3 py-2 text-sm font-normal uppercase"
                    />
                  </label>
                  <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                    Số lượng nhập *
                    <input
                      name="quantity"
                      type="number"
                      min="1"
                      required
                      placeholder="Nhập số lượng"
                      className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                    />
                  </label>
                  <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                    Giá nhập (₫) *
                    <input
                      name="importPrice"
                      type="number"
                      min="1"
                      required
                      placeholder="VD: 19000"
                      className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                    />
                  </label>
                  <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                    Ngày nhập *
                    <input
                      name="importedAt"
                      type="date"
                      required
                      defaultValue="2026-12-08"
                      className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                    />
                  </label>
                  <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                    Hạn sử dụng *
                    <input
                      name="expiryDate"
                      type="date"
                      required
                      defaultValue="2026-12-20"
                      className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                    />
                  </label>
                  <div className="sm:col-span-2 flex items-center justify-between gap-4 pt-2">
                    <p role="status" className="text-sm font-medium text-primary">
                      {receiveMsg}
                    </p>
                    <button
                      type="submit"
                      disabled={receivePending}
                      className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
                    >
                      {receivePending ? 'Đang nhập…' : 'Tạo phiếu nhập kho'}
                    </button>
                  </div>
                </form>
              ) : (
                <form action={adjustSubmit} className="grid gap-4 sm:grid-cols-2">
                  <label className="grid gap-1 text-xs font-semibold text-ink-secondary sm:col-span-2">
                    Chọn lô hàng *
                    <select
                      name="batchId"
                      required
                      defaultValue=""
                      className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                    >
                      <option value="" disabled>
                        Chọn lô hàng
                      </option>
                      {batches.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.code} — {b.productName} (còn {b.remaining}, HSD{' '}
                          {formatDateVN(b.expiryDate)})
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                    Loại thao tác *
                    <select
                      name="mode"
                      defaultValue={adjustMode === 'export' ? 'export' : 'adjust_sub'}
                      className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                    >
                      {adjustMode === 'export' ? (
                        <option value="export">Xuất kho / Xuất hủy (-)</option>
                      ) : (
                        <>
                          <option value="adjust_sub">Điều chỉnh giảm kiểm kê (-)</option>
                          <option value="adjust_add">Điều chỉnh tăng kiểm kê (+)</option>
                        </>
                      )}
                    </select>
                  </label>

                  <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                    Số lượng *
                    <input
                      name="quantity"
                      type="number"
                      min="1"
                      required
                      placeholder="Nhập số lượng"
                      className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                    />
                  </label>

                  <label className="grid gap-1 text-xs font-semibold text-ink-secondary sm:col-span-2">
                    Ghi chú
                    <input
                      name="note"
                      placeholder="Ghi thêm nguyên nhân chênh lệch / xuất hủy..."
                      className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                    />
                  </label>

                  <div className="sm:col-span-2 flex items-center justify-between gap-4 pt-2">
                    <p role="status" className="text-sm font-medium text-primary">
                      {adjustMsg}
                    </p>
                    <button
                      type="submit"
                      disabled={adjustPending}
                      className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
                    >
                      {adjustPending ? 'Đang lưu…' : 'Tạo phiếu điều chỉnh'}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Cột phải: Thông tin tồn kho + Lưu ý kiểm kho */}
            <div className="space-y-5">
              {selectedProduct && (
                <div className="bg-white rounded-2xl border border-line/80 p-5 space-y-3 text-sm">
                  <div className="font-bold text-base text-ink">Thông tin tồn kho</div>
                  <div className="text-xs text-muted">{selectedProduct.name}</div>
                  <div className="flex justify-between">
                    <span className="text-ink-secondary">Tồn hiện tại</span>
                    <strong className="text-primary">
                      {selectedProduct.stock} {selectedProduct.unit}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-secondary">Nhóm sản phẩm</span>
                    <strong>{selectedProduct.categoryName}</strong>
                  </div>
                  <div className="pt-2 border-t border-line text-xs text-muted">
                    Mức tồn tối thiểu: {selectedProduct.minStock} {selectedProduct.unit}
                  </div>
                </div>
              )}

              <div className="bg-white rounded-2xl border border-line/80 p-5 space-y-2 text-xs text-ink-secondary">
                <div className="font-bold text-sm text-ink">Lưu ý kiểm kho</div>
                <p>• Kiểm tra bao bì trước khi nhập kho.</p>
                <p>• Ghi ngày sản xuất và hạn dùng của lô.</p>
                <p>• Ưu tiên xuất sản phẩm gần hết hạn (FEFO).</p>
              </div>
            </div>
          </div>

          {/* Giao dịch gần đây */}
          <div className="bg-white rounded-2xl border border-line/80 p-5 space-y-3 overflow-x-auto">
            <h2 className="text-base font-bold text-ink">Giao dịch gần đây</h2>
            <table className="w-full text-sm text-left">
              <tbody className="divide-y divide-line/70">
                {transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className="py-3 pr-3 text-xs text-muted whitespace-nowrap">
                      {formatDateTimeVN(tx.createdAt)}
                    </td>
                    <td className="py-3 px-3 font-semibold whitespace-nowrap">
                      {tx.type === 'import'
                        ? 'Nhập kho'
                        : tx.type === 'export'
                          ? 'Xuất kho'
                          : 'Điều chỉnh'}
                    </td>
                    <td className="py-3 px-3">
                      <span>{tx.productName}</span>
                      {tx.batchCode && (
                        <span className="text-xs font-mono text-muted ml-2">({tx.batchCode})</span>
                      )}
                    </td>
                    <td
                      className={`py-3 px-3 font-bold text-right whitespace-nowrap ${
                        tx.quantityChange >= 0 ? 'text-primary' : 'text-danger-dark'
                      }`}
                    >
                      {tx.quantityChange >= 0 ? `+${tx.quantityChange}` : tx.quantityChange}
                    </td>
                    <td className="py-3 pl-3 text-right whitespace-nowrap">
                      <span className="inline-block px-2.5 py-0.5 rounded-full bg-primary-soft/75 text-primary text-xs font-semibold">
                        Hoàn tất
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: QUẢN LÝ LÔ HÀNG (842:13592) */}
      {activeTab === 'batches' && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-line/80 p-4 grid gap-3 md:grid-cols-[1fr_200px_200px]">
            <div className="relative">
              <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchBatch}
                onChange={(e) => setSearchBatch(e.target.value)}
                placeholder="Tìm sản phẩm, mã lô..."
                className="w-full rounded-xl border border-line pl-9 pr-3 py-2 text-sm"
              />
            </div>
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="rounded-xl border border-line bg-white px-3 py-2 text-sm"
            >
              <option value="all">Tất cả danh mục</option>
              {categoriesUnique.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-line bg-white px-3 py-2 text-sm"
            >
              <option value="all">Tình trạng lô: Tất cả</option>
              <option value="good">Còn tốt</option>
              <option value="expiring_soon">Sắp hết hạn</option>
              <option value="expired">Đã hết hạn</option>
              <option value="empty">Đã hết hàng</option>
            </select>
          </div>

          <div className="bg-white rounded-2xl border border-line/80 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-surface text-ink-secondary font-semibold border-b border-line">
                <tr>
                  <th className="py-3 px-4">Sản phẩm / Mã lô</th>
                  <th className="py-3 px-4">Danh mục</th>
                  <th className="py-3 px-4">Ngày nhập</th>
                  <th className="py-3 px-4">Hạn sử dụng</th>
                  <th className="py-3 px-4">SL tồn</th>
                  <th className="py-3 px-4">Trạng thái</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/80">
                {filteredBatches.map((b) => {
                  const badge = statusBadge(b);
                  return (
                    <tr key={b.id} className="hover:bg-surface/40">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-ink">{b.productName}</div>
                        <div className="text-xs font-mono text-muted">{b.code}</div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">{b.categoryName}</td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {formatDateVN(b.importedAt)}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {formatDateVN(b.expiryDate)}
                      </td>
                      <td className="py-3.5 px-4 font-semibold whitespace-nowrap">
                        {b.remaining} {b.unit}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setDetailBatch(b)}
                          className="text-primary font-semibold text-xs hover:underline"
                        >
                          Chi tiết ›
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* 4 Thẻ tổng kết đáy bảng chuẩn Figma 842:13592 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-line/80 p-5">
              <div className="text-xs font-medium text-muted">Tổng số lô</div>
              <div className="text-2xl font-bold text-primary mt-1">{batches.length} lô hàng</div>
            </div>
            <div className="bg-white rounded-2xl border border-line/80 p-5">
              <div className="text-xs font-medium text-muted">Tổng số lượng</div>
              <div className="text-2xl font-bold text-primary mt-1">
                {new Intl.NumberFormat('vi-VN').format(totalRemainingUnits)}
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-line/80 p-5">
              <div className="text-xs font-medium text-muted">Sắp hết hạn</div>
              <div className="text-2xl font-bold text-primary mt-1">
                {expiringOrExpired.length} lô
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-line/80 p-5">
              <div className="text-xs font-medium text-muted">Đã hết hàng</div>
              <div className="text-2xl font-bold text-primary mt-1">{emptyBatches.length} lô</div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Chi tiết lô hàng (841:13046) */}
      {detailBatch && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-line w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <div>
                <h3 className="text-lg font-bold text-ink">Chi tiết lô hàng</h3>
                <p className="text-xs text-muted">
                  {detailBatch.productName} · {detailBatch.code}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailBatch(null)}
                className="p-1 rounded-lg hover:bg-surface"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-surface p-3">
                <div className="text-xs text-muted">Số lượng tồn</div>
                <div className="font-bold text-primary text-lg">
                  {detailBatch.remaining} / {detailBatch.initial} {detailBatch.unit}
                </div>
              </div>
              <div className="rounded-xl bg-surface p-3">
                <div className="text-xs text-muted">Hạn sử dụng</div>
                <div className="font-bold text-lg">{formatDateVN(detailBatch.expiryDate)}</div>
              </div>
              <div>
                <span className="text-xs text-muted block">Ngày nhập kho</span>
                <strong>{formatDateVN(detailBatch.importedAt)}</strong>
              </div>
              <div>
                <span className="text-xs text-muted block">Giá nhập đơn vị</span>
                <strong>{formatVND(detailBatch.importPrice)}</strong>
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setDetailBatch(null)}
                className="px-5 py-2 rounded-xl bg-primary text-white text-sm font-semibold"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Thêm lô hàng */}
      {showAddBatchModal && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-line w-full max-w-xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h3 className="text-lg font-bold text-ink">Thêm lô hàng mới</h3>
              <button
                type="button"
                onClick={() => setShowAddBatchModal(false)}
                className="p-1 rounded-lg hover:bg-surface"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form action={receiveSubmit} className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                Mã lô *
                <input
                  name="batchCode"
                  required
                  placeholder="VD: NC36-2612D"
                  className="rounded-xl border border-line px-3 py-2 text-sm font-normal uppercase"
                />
              </label>
              <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                Sản phẩm *
                <select
                  name="productId"
                  defaultValue=""
                  required
                  className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                >
                  <option value="" disabled>
                    Chọn sản phẩm
                  </option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                Số lượng nhập *
                <input
                  name="quantity"
                  type="number"
                  min="1"
                  required
                  className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                />
              </label>
              <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                Giá nhập (₫) *
                <input
                  name="importPrice"
                  type="number"
                  min="1"
                  required
                  className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                />
              </label>
              <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                Ngày nhập *
                <input
                  name="importedAt"
                  type="date"
                  required
                  defaultValue="2026-12-08"
                  className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                />
              </label>
              <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                Hạn sử dụng *
                <input
                  name="expiryDate"
                  type="date"
                  required
                  defaultValue="2026-12-20"
                  className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                />
              </label>
              {receiveMsg && (
                <p role="status" className="sm:col-span-2 text-sm font-medium text-primary">
                  {receiveMsg}
                </p>
              )}
              <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddBatchModal(false)}
                  className="px-4 py-2 rounded-xl border border-line text-sm font-semibold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={receivePending}
                  className="px-5 py-2 rounded-xl bg-primary text-white text-sm font-semibold"
                >
                  {receivePending ? 'Đang lưu…' : 'Nhập lô'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
