'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import {
  createComboAction,
  createPromotionAction,
  createVoucherAction,
  deleteComboAction,
  deletePromotionAction,
  deleteVoucherAction,
  toggleComboStatusAction,
  type PromoActionResult,
} from '@/actions/admin/promotions';
import { formatDateVN, formatVND } from '@/lib/format';
import { Plus, Trash2 } from 'lucide-react';

export type PromoTab = 'vouchers' | 'programs' | 'combos';

interface VoucherRow {
  id: number;
  code: string;
  discountType: 'fixed' | 'percent';
  discountValue: number;
  minOrderValue: number;
  startDate: string;
  endDate: string;
  usageLimit: number;
  usedCount: number;
  status: 'active' | 'upcoming' | 'expired';
}

interface PromotionRow {
  id: number;
  name: string;
  description: string;
  promoType: 'buy_x_get_y' | 'order_discount' | 'product_discount';
  productName: string | null;
  buyQty: number | null;
  giftQty: number | null;
  startDate: string;
  endDate: string;
  status: 'active' | 'upcoming' | 'expired';
}

interface ComboRow {
  id: number;
  code: string;
  name: string;
  servingNote: string | null;
  description: string;
  comboPrice: number;
  originalPrice: number;
  status: 'active' | 'inactive';
  itemsText: string;
}

interface ProductOption {
  id: number;
  name: string;
  price: number;
  unit: string;
}

interface PromotionsManagerProps {
  activeTab: PromoTab;
  vouchers: VoucherRow[];
  promotions: PromotionRow[];
  combos: ComboRow[];
  productOptions: ProductOption[];
}

const PROMO_STATUS_BADGE: Record<'active' | 'upcoming' | 'expired', { label: string; cls: string }> = {
  active: { label: 'Đang áp dụng', cls: 'bg-success-soft text-[#146C0B]' },
  upcoming: { label: 'Chưa bắt đầu', cls: 'bg-warning-soft text-[#7A6200]' },
  expired: { label: 'Hết hạn', cls: 'bg-danger-soft text-danger-dark' },
};

function FeedbackBanner({ state }: { state: PromoActionResult | null }) {
  if (!state) return null;
  return (
    <p
      role="status"
      className={`text-sm font-medium rounded-xl px-4 py-2.5 border ${
        state.ok
          ? 'bg-success-soft/60 border-success/30 text-[#146C0B]'
          : 'bg-danger-soft/60 border-danger/30 text-danger-dark'
      }`}
    >
      {state.message}
    </p>
  );
}

export function PromotionsManager({
  activeTab,
  vouchers,
  promotions,
  combos,
  productOptions,
}: PromotionsManagerProps) {
  const [voucherState, voucherSubmit, voucherPending] = useActionState(createVoucherAction, null);
  const [delVoucherState, delVoucherSubmit] = useActionState(deleteVoucherAction, null);

  const [promoState, promoSubmit, promoPending] = useActionState(createPromotionAction, null);
  const [delPromoState, delPromoSubmit] = useActionState(deletePromotionAction, null);

  const [comboState, comboSubmit, comboPending] = useActionState(createComboAction, null);
  const [toggleComboState, toggleComboSubmit] = useActionState(toggleComboStatusAction, null);
  const [delComboState, delComboSubmit] = useActionState(deleteComboAction, null);

  const [searchTerm, setSearchTerm] = useState('');
  const [comboRows, setComboRows] = useState<{ productId: number; quantity: number }[]>(() =>
    productOptions.length > 0 ? [{ productId: productOptions[0].id, quantity: 1 }] : []
  );

  const estimatedOriginal = comboRows.reduce((sum, row) => {
    const prod = productOptions.find((p) => p.id === row.productId);
    return sum + (prod ? prod.price * row.quantity : 0);
  }, 0);

  const tabs: { key: PromoTab; label: string; count: number }[] = [
    { key: 'vouchers', label: 'Mã giảm giá', count: vouchers.length },
    { key: 'programs', label: 'Chương trình khuyến mãi', count: promotions.length },
    { key: 'combos', label: 'Combo ưu đãi', count: combos.length },
  ];

  const q = searchTerm.trim().toLowerCase();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-ink">Quản lý khuyến mãi</h1>
          <p className="text-sm text-muted mt-1">
            Quản lý Mã giảm giá (Voucher), Chương trình Mua X tặng Y và Combo ưu đãi
          </p>
        </div>
      </div>

      {/* 3 Tabs chuẩn Figma */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-3">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <Link
              key={tab.key}
              href={`/admin/promotions?tab=${tab.key}`}
              className={
                activeTab === tab.key
                  ? 'px-4 py-2 rounded-xl bg-primary text-white text-sm font-semibold'
                  : 'px-4 py-2 rounded-xl bg-white border border-line text-sm font-medium text-ink-secondary hover:bg-surface'
              }
            >
              {tab.label} ({tab.count})
            </Link>
          ))}
        </div>

        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Tìm theo mã hoặc tên..."
          className="rounded-xl border border-line bg-white px-3.5 py-2 text-sm w-64 focus:outline-none focus:border-primary"
        />
      </div>

      {/* TAB 1: MÃ GIẢM GIÁ */}
      {activeTab === 'vouchers' && (
        <div className="space-y-6">
          <form
            action={voucherSubmit}
            className="bg-white rounded-2xl border border-line p-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <h2 className="col-span-full text-base font-bold text-ink">Tạo mã giảm giá mới</h2>
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
              Mã voucher *
              <input
                name="code"
                type="text"
                required
                placeholder="VD: GIAM30K"
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal uppercase"
              />
            </label>
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
              Loại giảm *
              <select
                name="discountType"
                defaultValue="fixed"
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              >
                <option value="fixed">Số tiền cố định (₫)</option>
                <option value="percent">Phần trăm (%)</option>
              </select>
            </label>
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
              Mức giảm *
              <input
                name="discountValue"
                type="number"
                min="1"
                required
                placeholder="VD: 30000 hoặc 10"
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
              Đơn tối thiểu (₫)
              <input
                name="minOrderValue"
                type="number"
                min="0"
                defaultValue="0"
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
              Giới hạn lượt dùng *
              <input
                name="usageLimit"
                type="number"
                min="1"
                defaultValue="100"
                required
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
              Ngày bắt đầu *
              <input
                name="startDate"
                type="date"
                required
                defaultValue="2026-12-07"
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
              Ngày kết thúc *
              <input
                name="endDate"
                type="date"
                required
                defaultValue="2026-12-31"
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              />
            </label>
            <div className="flex items-end">
              <button
                type="submit"
                disabled={voucherPending}
                className="w-full rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
              >
                {voucherPending ? 'Đang tạo…' : '+ Tạo mã giảm giá'}
              </button>
            </div>
            <div className="col-span-full">
              <FeedbackBanner state={voucherState ?? delVoucherState} />
            </div>
          </form>

          <div className="bg-white rounded-2xl border border-line overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-surface text-ink-secondary font-semibold border-b border-line">
                <tr>
                  <th className="px-4 py-3">Mã voucher</th>
                  <th className="px-4 py-3">Mức giảm</th>
                  <th className="px-4 py-3">Đơn tối thiểu</th>
                  <th className="px-4 py-3">Lượt dùng</th>
                  <th className="px-4 py-3">Hạn dùng</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {vouchers
                  .filter((v) => !q || v.code.toLowerCase().includes(q))
                  .map((v) => {
                    const badge = PROMO_STATUS_BADGE[v.status];
                    return (
                      <tr key={v.id} className="hover:bg-surface/40">
                        <td className="px-4 py-3.5 font-mono font-bold text-primary">{v.code}</td>
                        <td className="px-4 py-3.5 font-semibold">
                          {v.discountType === 'percent'
                            ? `${v.discountValue}%`
                            : formatVND(v.discountValue)}
                        </td>
                        <td className="px-4 py-3.5">{formatVND(v.minOrderValue)}</td>
                        <td className="px-4 py-3.5">
                          {v.usedCount} / {v.usageLimit}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-ink-secondary">
                          {formatDateVN(v.startDate)} – {formatDateVN(v.endDate)}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${badge.cls}`}
                          >
                            {badge.label}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <form action={delVoucherSubmit} className="inline">
                            <input type="hidden" name="id" value={v.id} />
                            <button
                              type="submit"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-danger/40 text-danger-dark text-xs font-semibold hover:bg-danger-soft"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Xóa</span>
                            </button>
                          </form>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: CHƯƠNG TRÌNH KHUYẾN MÃI */}
      {activeTab === 'programs' && (
        <div className="space-y-6">
          <form
            action={promoSubmit}
            className="bg-white rounded-2xl border border-line p-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <h2 className="col-span-full text-base font-bold text-ink">
              Tạo chương trình khuyến mại (Mua X tặng Y / Ưu đãi)
            </h2>
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
              Tên chương trình *
              <input
                name="name"
                type="text"
                required
                placeholder="VD: Mua 10 tặng 1"
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
              Loại ưu đãi *
              <select
                name="promoType"
                defaultValue="buy_x_get_y"
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              >
                <option value="buy_x_get_y">Mua X tặng Y</option>
                <option value="order_discount">Ưu đãi theo đơn hàng</option>
                <option value="product_discount">Giảm trực tiếp sản phẩm</option>
              </select>
            </label>
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
              Sản phẩm áp dụng
              <select
                name="productId"
                defaultValue=""
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              >
                <option value="">Tất cả sản phẩm</option>
                {productOptions.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-2 min-w-0">
              <label className="grid gap-1 text-xs font-semibold text-ink-secondary min-w-0">
                SL mua *
                <input
                  name="buyQty"
                  type="number"
                  min="1"
                  defaultValue="10"
                  required
                  className="w-full min-w-0 rounded-lg border border-line px-3 py-2 text-sm font-normal"
                />
              </label>
              <label className="grid gap-1 text-xs font-semibold text-ink-secondary min-w-0">
                SL tặng
                <input
                  name="giftQty"
                  type="number"
                  min="0"
                  defaultValue="1"
                  className="w-full min-w-0 rounded-lg border border-line px-3 py-2 text-sm font-normal"
                />
              </label>
            </div>
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary sm:col-span-2">
              Mô tả chi tiết *
              <input
                name="description"
                type="text"
                required
                placeholder="VD: Mua 10 cọc nem chua dài tặng 1 cọc cùng loại"
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
              Ngày bắt đầu *
              <input
                name="startDate"
                type="date"
                required
                defaultValue="2026-12-07"
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
              Ngày kết thúc *
              <input
                name="endDate"
                type="date"
                required
                defaultValue="2026-12-31"
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              />
            </label>
            <div className="col-span-full flex flex-wrap items-center gap-4">
              <button
                type="submit"
                disabled={promoPending}
                className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
              >
                {promoPending ? 'Đang tạo…' : '+ Tạo chương trình'}
              </button>
              <FeedbackBanner state={promoState ?? delPromoState} />
            </div>
          </form>

          <div className="bg-white rounded-2xl border border-line overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-surface text-ink-secondary font-semibold border-b border-line">
                <tr>
                  <th className="px-4 py-3">Tên chương trình</th>
                  <th className="px-4 py-3">Chi tiết ưu đãi</th>
                  <th className="px-4 py-3">Sản phẩm áp dụng</th>
                  <th className="px-4 py-3">Thời gian</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {promotions
                  .filter(
                    (p) =>
                      !q ||
                      p.name.toLowerCase().includes(q) ||
                      p.description.toLowerCase().includes(q)
                  )
                  .map((p) => {
                    const badge = PROMO_STATUS_BADGE[p.status];
                    return (
                      <tr key={p.id} className="hover:bg-surface/40">
                        <td className="px-4 py-3.5 font-semibold text-ink">{p.name}</td>
                        <td className="px-4 py-3.5 text-ink-secondary">
                          <div>{p.description}</div>
                          {p.promoType === 'buy_x_get_y' && (
                            <div className="text-xs text-primary font-medium mt-0.5">
                              Mua {p.buyQty} tặng {p.giftQty}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3.5">{p.productName ?? 'Toàn cửa hàng'}</td>
                        <td className="px-4 py-3.5 text-xs text-ink-secondary">
                          {formatDateVN(p.startDate)} – {formatDateVN(p.endDate)}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${badge.cls}`}
                          >
                            {badge.label}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <form action={delPromoSubmit} className="inline">
                            <input type="hidden" name="id" value={p.id} />
                            <button
                              type="submit"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-danger/40 text-danger-dark text-xs font-semibold hover:bg-danger-soft"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Xóa</span>
                            </button>
                          </form>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: COMBO ƯU ĐÃI */}
      {activeTab === 'combos' && (
        <div className="space-y-6">
          <form action={comboSubmit} className="bg-white rounded-2xl border border-line p-5 space-y-4">
            <h2 className="text-base font-bold text-ink">Thêm Combo ưu đãi mới</h2>
            <input type="hidden" name="itemsJson" value={JSON.stringify(comboRows)} />

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                Mã combo *
                <input
                  name="code"
                  type="text"
                  required
                  placeholder="VD: CB004"
                  className="rounded-lg border border-line px-3 py-2 text-sm font-normal uppercase"
                />
              </label>
              <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                Tên combo *
                <input
                  name="name"
                  type="text"
                  required
                  placeholder="VD: Combo Quà Biếu Tết"
                  className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
                />
              </label>
              <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                Giá bán combo (₫) *
                <input
                  name="comboPrice"
                  type="number"
                  min="1"
                  required
                  placeholder="VD: 145000"
                  className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
                />
              </label>
              <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                Khẩu phần / Phù hợp
                <input
                  name="servingNote"
                  type="text"
                  defaultValue="3–5 người"
                  className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
                />
              </label>
            </div>

            <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
              Mô tả combo *
              <input
                name="description"
                type="text"
                required
                placeholder="Gồm 2 cọc nem dài, 1 nem vuông..."
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              />
            </label>

            <div className="rounded-xl bg-surface/60 border border-line p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase text-ink-secondary">
                  Sản phẩm trong combo (Tổng giá gốc ước tính: {formatVND(estimatedOriginal)})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (productOptions.length === 0) return;
                    setComboRows((prev) => [
                      ...prev,
                      { productId: productOptions[0].id, quantity: 1 },
                    ]);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-white border border-line text-xs font-semibold text-primary hover:bg-primary-soft/30"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Thêm sản phẩm</span>
                </button>
              </div>

              <div className="space-y-2">
                {comboRows.map((row, index) => (
                  <div key={index} className="flex flex-wrap items-center gap-3">
                    <select
                      value={row.productId}
                      onChange={(e) => {
                        const pid = Number(e.target.value);
                        setComboRows((prev) =>
                          prev.map((item, i) => (i === index ? { ...item, productId: pid } : item))
                        );
                      }}
                      className="flex-1 min-w-[220px] rounded-lg border border-line bg-white px-3 py-2 text-sm"
                    >
                      {productOptions.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({formatVND(p.price)} / {p.unit})
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min="1"
                      value={row.quantity}
                      onChange={(e) => {
                        const qty = Math.max(1, Number(e.target.value) || 1);
                        setComboRows((prev) =>
                          prev.map((item, i) => (i === index ? { ...item, quantity: qty } : item))
                        );
                      }}
                      className="w-24 rounded-lg border border-line bg-white px-3 py-2 text-sm"
                    />
                    {comboRows.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setComboRows((prev) => prev.filter((_, i) => i !== index))
                        }
                        className="p-2 rounded-lg text-danger-dark hover:bg-danger-soft/60"
                        aria-label="Xóa dòng sản phẩm"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="submit"
                disabled={comboPending}
                className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
              >
                {comboPending ? 'Đang tạo…' : '+ Tạo combo ưu đãi'}
              </button>
              <FeedbackBanner state={comboState ?? toggleComboState ?? delComboState} />
            </div>
          </form>

          <div className="bg-white rounded-2xl border border-line overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-surface text-ink-secondary font-semibold border-b border-line">
                <tr>
                  <th className="px-4 py-3">Mã / Tên combo</th>
                  <th className="px-4 py-3">Thành phần món</th>
                  <th className="px-4 py-3">Giá combo</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {combos
                  .filter(
                    (c) =>
                      !q ||
                      c.name.toLowerCase().includes(q) ||
                      c.code.toLowerCase().includes(q)
                  )
                  .map((c) => (
                    <tr key={c.id} className="hover:bg-surface/40">
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-ink">{c.name}</div>
                        <div className="text-xs font-mono text-muted">
                          {c.code} · {c.servingNote ?? '—'}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink-secondary">
                        <div>{c.itemsText || c.description}</div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="font-bold text-danger-dark">{formatVND(c.comboPrice)}</div>
                        <div className="text-xs text-muted line-through">
                          {formatVND(c.originalPrice)}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            c.status === 'active'
                              ? 'bg-success-soft text-[#146C0B]'
                              : 'bg-surface text-muted'
                          }`}
                        >
                          {c.status === 'active' ? 'Đang bán' : 'Tạm ẩn'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap space-x-2">
                        <form action={toggleComboSubmit} className="inline">
                          <input type="hidden" name="id" value={c.id} />
                          <button
                            type="submit"
                            className="px-2.5 py-1 rounded-lg border border-line text-xs font-semibold hover:bg-surface"
                          >
                            {c.status === 'active' ? 'Ẩn' : 'Bật bán'}
                          </button>
                        </form>
                        <form action={delComboSubmit} className="inline">
                          <input type="hidden" name="id" value={c.id} />
                          <button
                            type="submit"
                            className="px-2.5 py-1 rounded-lg border border-danger/40 text-danger-dark text-xs font-semibold hover:bg-danger-soft"
                          >
                            Xóa
                          </button>
                        </form>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
