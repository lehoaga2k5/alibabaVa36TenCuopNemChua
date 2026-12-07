/**
 * 🛠️ THÀNH VIÊN A — KHO HÀNG & QUẢN LÝ LÔ HẠN SỬ DỤNG (FEFO)
 * Figma Nodes: 841:13049 (Tổng quan kho), 842:13592 (Quản lý lô), 841:13044 (Điều chỉnh kho)
 */

import { adjustBatchStock, receiveBatch } from '@/actions/admin/catalog';
import { CatalogForm } from '@/components/admin/catalog-form';
import { db, inventoryBatches, inventoryTransactions, products } from '@/db';
import { formatDateTimeVN, formatDateVN, formatVND } from '@/lib/format';
import { asc, desc, eq } from 'drizzle-orm';
import { AlertTriangle } from 'lucide-react';

export const dynamic = 'force-dynamic';

function getTodayIsoVN(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(
    new Date()
  );
}

export default async function WarehousePage() {
  const todayIso = getTodayIsoVN();
  const todayTs = Date.parse(todayIso);
  const msPerDay = 24 * 60 * 60 * 1000;

  const [options, rows, recentTransactions] = await Promise.all([
    db.select().from(products).orderBy(products.name),
    db
      .select({
        id: inventoryBatches.id,
        code: inventoryBatches.batchCode,
        product: products.name,
        unit: products.unit,
        imported: inventoryBatches.importedAt,
        expiry: inventoryBatches.expiryDate,
        initial: inventoryBatches.quantityInitial,
        remaining: inventoryBatches.quantityRemaining,
        importPrice: inventoryBatches.importPrice,
      })
      .from(inventoryBatches)
      .innerJoin(products, eq(inventoryBatches.productId, products.id))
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
      .limit(15),
  ]);

  const enrichedBatches = rows.map((row) => {
    const daysLeft = Math.ceil((Date.parse(row.expiry) - todayTs) / msPerDay);
    const computedStatus =
      daysLeft < 0 ? 'expired' : daysLeft <= 15 ? 'expiring_soon' : 'good';
    return { ...row, daysLeft, computedStatus };
  });

  const activeBatches = enrichedBatches.filter((b) => b.remaining > 0);
  const expiringOrExpired = activeBatches.filter(
    (b) => b.computedStatus === 'expiring_soon' || b.computedStatus === 'expired'
  );
  const totalRemainingUnits = activeBatches.reduce((sum, b) => sum + b.remaining, 0);
  const totalInventoryValue = activeBatches.reduce(
    (sum, b) => sum + b.remaining * b.importPrice,
    0
  );

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-ink">Kho hàng & Lô hạn sử dụng</h1>
        <p className="text-sm text-muted mt-1">
          Xuất kho tự động theo nguyên tắc FEFO (lô còn hạn gần nhất xuất trước)
        </p>
      </div>

      {/* KPI tổng quan kho */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-line p-5">
          <div className="text-xs font-semibold text-muted uppercase">Lô đang lưu kho</div>
          <div className="text-2xl font-bold text-primary mt-1.5">{activeBatches.length} lô</div>
        </div>
        <div className="bg-white rounded-2xl border border-line p-5">
          <div className="text-xs font-semibold text-muted uppercase">Tổng tồn theo lô</div>
          <div className="text-2xl font-bold text-primary mt-1.5">
            {new Intl.NumberFormat('vi-VN').format(totalRemainingUnits)}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-line p-5">
          <div className="text-xs font-semibold text-muted uppercase">Cảnh báo hạn dùng</div>
          <div className="text-2xl font-bold text-danger-dark mt-1.5">
            {expiringOrExpired.length} lô
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-line p-5">
          <div className="text-xs font-semibold text-muted uppercase">Giá trị tồn (giá nhập)</div>
          <div className="text-2xl font-bold text-primary mt-1.5">
            {formatVND(totalInventoryValue)}
          </div>
        </div>
      </div>

      {/* Cảnh báo lô sắp hết hạn / đã hết hạn */}
      {expiringOrExpired.length > 0 && (
        <div className="rounded-2xl border border-warning/60 bg-warning-soft/70 p-4 space-y-2">
          <div className="flex items-center gap-2 font-bold text-sm text-[#7A6200]">
            <AlertTriangle className="w-4 h-4" />
            <span>Cảnh báo hạn sử dụng ({expiringOrExpired.length} lô cần ưu tiên xử lý)</span>
          </div>
          <ul className="text-xs text-[#6B5600] grid sm:grid-cols-2 gap-1.5">
            {expiringOrExpired.map((b) => (
              <li key={b.id}>
                • <strong>{b.code}</strong> ({b.product}): còn {b.remaining} {b.unit} —{' '}
                {b.daysLeft < 0
                  ? `ĐÃ HẾT HẠN ${Math.abs(b.daysLeft)} ngày (${formatDateVN(b.expiry)})`
                  : `còn ${b.daysLeft} ngày (${formatDateVN(b.expiry)})`}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Form Nhập lô */}
      <CatalogForm action={receiveBatch} title="Nhập lô">
        <label className="grid gap-1 text-sm font-medium">
          Mã lô
          <input className="rounded-lg border border-line p-2" name="batchCode" type="text" required />
        </label>
        <label className="grid gap-1 text-sm font-medium">
          Sản phẩm
          <select className="rounded-lg border border-line p-2" name="productId" defaultValue="" required>
            <option value="" disabled>
              Chọn sản phẩm
            </option>
            {options.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-medium">
          Số lượng nhập
          <input
            className="rounded-lg border border-line p-2"
            name="quantity"
            type="number"
            min="1"
            step="1"
            required
          />
        </label>
        <label className="grid gap-1 text-sm font-medium">
          Giá nhập (₫)
          <input
            className="rounded-lg border border-line p-2"
            name="importPrice"
            type="number"
            min="1"
            step="1"
            required
          />
        </label>
        <label className="grid gap-1 text-sm font-medium">
          Ngày nhập
          <input className="rounded-lg border border-line p-2" name="importedAt" type="date" required />
        </label>
        <label className="grid gap-1 text-sm font-medium">
          Hạn sử dụng
          <input className="rounded-lg border border-line p-2" name="expiryDate" type="date" required />
        </label>
      </CatalogForm>

      {/* Form Điều chỉnh / Xuất hủy thủ công */}
      <CatalogForm action={adjustBatchStock} title="Điều chỉnh / Xuất kho thủ công">
        <label className="grid gap-1 text-sm font-medium">
          Chọn lô hàng
          <select className="rounded-lg border border-line p-2" name="batchId" defaultValue="" required>
            <option value="" disabled>
              Chọn lô hàng
            </option>
            {enrichedBatches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.code} — {b.product} (còn {b.remaining}, HSD {formatDateVN(b.expiry)})
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-medium">
          Loại thao tác
          <select className="rounded-lg border border-line p-2" name="mode" defaultValue="export">
            <option value="export">Xuất kho thủ công / Xuất hủy (-)</option>
            <option value="adjust_sub">Điều chỉnh giảm kiểm kê (-)</option>
            <option value="adjust_add">Điều chỉnh tăng kiểm kê (+)</option>
          </select>
        </label>
        <label className="grid gap-1 text-sm font-medium">
          Số lượng
          <input
            className="rounded-lg border border-line p-2"
            name="quantity"
            type="number"
            min="1"
            step="1"
            required
          />
        </label>
        <label className="grid gap-1 text-sm font-medium sm:col-span-2 lg:col-span-3">
          Ghi chú phiếu kho
          <input
            className="rounded-lg border border-line p-2"
            name="note"
            type="text"
            placeholder="Ví dụ: Xuất hủy hàng hết hạn / Kiểm kê định kỳ..."
          />
        </label>
      </CatalogForm>

      {/* Bảng danh sách lô theo thứ tự FEFO */}
      <div className="overflow-x-auto rounded-2xl border border-line bg-white">
        <div className="px-5 py-3.5 border-b border-line font-bold text-sm text-ink">
          Danh sách lô sản phẩm (Sắp xếp theo hạn sử dụng gần nhất — FEFO)
        </div>
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Kho hàng</caption>
          <thead className="bg-surface text-ink-secondary">
            <tr>
              <th className="p-3.5">Mã lô</th>
              <th className="p-3.5">Sản phẩm</th>
              <th className="p-3.5">Ngày nhập</th>
              <th className="p-3.5">Hạn sử dụng</th>
              <th className="p-3.5">Còn lại / Ban đầu</th>
              <th className="p-3.5">Trạng thái lô</th>
            </tr>
          </thead>
          <tbody>
            {enrichedBatches.map((row) => {
              const badge =
                row.computedStatus === 'expired'
                  ? { label: 'Đã hết hạn', cls: 'bg-danger-soft text-danger-dark' }
                  : row.computedStatus === 'expiring_soon'
                    ? {
                        label: `Sắp hết hạn (${row.daysLeft} ngày)`,
                        cls: 'bg-warning-soft text-[#7A6200]',
                      }
                    : { label: 'Còn tốt', cls: 'bg-success-soft text-[#146C0B]' };

              return (
                <tr key={row.id} className="border-t border-line hover:bg-surface/40">
                  <td className="p-3.5 font-mono text-xs font-semibold">{row.code}</td>
                  <td className="p-3.5 font-medium">{row.product}</td>
                  <td className="p-3.5">{formatDateVN(row.imported)}</td>
                  <td className="p-3.5">{formatDateVN(row.expiry)}</td>
                  <td className="p-3.5 font-semibold">
                    {row.remaining} / {row.initial} {row.unit}
                  </td>
                  <td className="p-3.5">
                    <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${badge.cls}`}>
                      {badge.label}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Lịch sử giao dịch kho gần đây */}
      <div className="overflow-x-auto rounded-2xl border border-line bg-white">
        <div className="px-5 py-3.5 border-b border-line font-bold text-sm text-ink">
          Lịch sử giao dịch kho gần nhất
        </div>
        <table className="w-full text-left text-sm">
          <thead className="bg-surface text-ink-secondary">
            <tr>
              <th className="p-3.5">Thời gian</th>
              <th className="p-3.5">Loại</th>
              <th className="p-3.5">Sản phẩm / Lô</th>
              <th className="p-3.5 text-right">Biến động</th>
              <th className="p-3.5">Ghi chú</th>
            </tr>
          </thead>
          <tbody>
            {recentTransactions.map((tx) => (
              <tr key={tx.id} className="border-t border-line">
                <td className="p-3.5 text-xs text-muted whitespace-nowrap">
                  {formatDateTimeVN(tx.createdAt)}
                </td>
                <td className="p-3.5 whitespace-nowrap">
                  <span
                    className={`inline-block whitespace-nowrap px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      tx.type === 'import'
                        ? 'bg-success-soft text-[#146C0B]'
                        : tx.type === 'export'
                          ? 'bg-info-soft text-[#1E40AF]'
                          : 'bg-warning-soft text-[#7A6200]'
                    }`}
                  >
                    {tx.type === 'import'
                      ? 'Nhập kho'
                      : tx.type === 'export'
                        ? 'Xuất kho'
                        : 'Điều chỉnh'}
                  </span>
                </td>
                <td className="p-3.5">
                  <div className="font-medium">{tx.productName}</div>
                  {tx.batchCode && (
                    <div className="text-xs font-mono text-muted">Lô: {tx.batchCode}</div>
                  )}
                </td>
                <td
                  className={`p-3.5 text-right font-bold ${
                    tx.quantityChange >= 0 ? 'text-success' : 'text-danger-dark'
                  }`}
                >
                  {tx.quantityChange >= 0 ? `+${tx.quantityChange}` : tx.quantityChange}
                </td>
                <td className="p-3.5 text-xs text-ink-secondary">{tx.note || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
