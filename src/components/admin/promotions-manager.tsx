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
  updateVoucherAction,
  type PromoActionResult,
} from '@/actions/admin/promotions';
import { formatDateVN, formatVND } from '@/lib/format';
import { Eye, Pencil, Plus, Search, Trash2, X } from 'lucide-react';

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

const PROMO_STATUS_BADGE: Record<'active' | 'upcoming' | 'expired', { label: string; cls: string }> = {
  active: { label: 'Đang áp dụng', cls: 'bg-primary-soft/75 text-primary' },
  upcoming: { label: 'Chưa bắt đầu', cls: 'bg-danger-soft text-danger-dark' },
  expired: { label: 'Hết hạn', cls: 'bg-surface text-muted' },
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
}: {
  activeTab: PromoTab;
  vouchers: VoucherRow[];
  promotions: PromotionRow[];
  combos: ComboRow[];
  productOptions: ProductOption[];
}) {
  const [voucherState, voucherSubmit, voucherPending] = useActionState(createVoucherAction, null);
  const [editVoucherState, editVoucherSubmit, editVoucherPending] = useActionState(
    updateVoucherAction,
    null
  );
  const [delVoucherState, delVoucherSubmit] = useActionState(deleteVoucherAction, null);

  const [promoState, promoSubmit, promoPending] = useActionState(createPromotionAction, null);
  const [delPromoState, delPromoSubmit] = useActionState(deletePromotionAction, null);

  const [comboState, comboSubmit, comboPending] = useActionState(createComboAction, null);
  const [toggleComboState, toggleComboSubmit] = useActionState(toggleComboStatusAction, null);
  const [delComboState, delComboSubmit] = useActionState(deleteComboAction, null);

  const [searchTerm, setSearchTerm] = useState('');
  const [voucherStatusFilter, setVoucherStatusFilter] = useState<'all' | 'active' | 'upcoming' | 'expired'>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [detailVoucher, setDetailVoucher] = useState<VoucherRow | null>(null);
  const [editVoucher, setEditVoucher] = useState<VoucherRow | null>(null);
  const [detailPromo, setDetailPromo] = useState<PromotionRow | null>(null);
  const [detailCombo, setDetailCombo] = useState<ComboRow | null>(null);

  const [comboRows, setComboRows] = useState<{ productId: number; quantity: number }[]>(() =>
    productOptions.length > 0 ? [{ productId: productOptions[0].id, quantity: 1 }] : []
  );

  const estimatedOriginal = comboRows.reduce((sum, row) => {
    const prod = productOptions.find((p) => p.id === row.productId);
    return sum + (prod ? prod.price * row.quantity : 0);
  }, 0);

  const tabs: { key: PromoTab; label: string }[] = [
    { key: 'vouchers', label: 'Mã giảm giá' },
    { key: 'programs', label: 'Chương trình khuyến mãi' },
    { key: 'combos', label: 'Combo ưu đãi' },
  ];

  const createBtnLabel =
    activeTab === 'vouchers'
      ? '+ Tạo mã giảm giá'
      : activeTab === 'programs'
        ? '+ Tạo chương trình khuyến mại'
        : '+ Tạo combo ưu đãi';

  const q = searchTerm.trim().toLowerCase();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold text-ink">Quản lý khuyến mãi</h1>
        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          {createBtnLabel}
        </button>
      </div>

      {/* Thanh 3 tab trắng chuẩn Figma 772:9350 */}
      <div className="bg-white rounded-2xl border border-line/80 px-5 flex flex-wrap gap-8">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <Link
              key={tab.key}
              href={`/admin/promotions?tab=${tab.key}`}
              className={`py-3.5 text-sm font-semibold border-b-2 transition-colors ${
                isActive
                  ? 'border-primary text-primary'
                  : 'border-transparent text-ink-secondary hover:text-primary'
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {/* Thanh tìm kiếm & bộ lọc */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[260px] max-w-md">
          <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={activeTab === 'vouchers' ? 'Tìm theo mã...' : 'Tìm theo tên...'}
            className="w-full rounded-xl border border-line bg-white pl-10 pr-3 py-2 text-sm"
          />
        </div>

        {activeTab === 'vouchers' && (
          <select
            value={voucherStatusFilter}
            onChange={(e) =>
              setVoucherStatusFilter(e.target.value as 'all' | 'active' | 'upcoming' | 'expired')
            }
            className="rounded-xl border border-line bg-white px-3.5 py-2 text-sm"
            aria-label="Lọc trạng thái voucher"
          >
            <option value="all">Trạng thái: Tất cả</option>
            <option value="active">Đang áp dụng</option>
            <option value="upcoming">Chưa bắt đầu</option>
            <option value="expired">Hết hạn</option>
          </select>
        )}
      </div>

      {/* Feedback Banner */}
      <FeedbackBanner
        state={
          voucherState ??
          editVoucherState ??
          delVoucherState ??
          promoState ??
          delPromoState ??
          comboState ??
          toggleComboState ??
          delComboState
        }
      />

      {/* TAB 1: MÃ GIẢM GIÁ */}
      {activeTab === 'vouchers' && (
        <div className="bg-white rounded-2xl border border-line/80 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-ink-secondary font-semibold border-b border-line">
              <tr>
                <th className="px-4 py-3.5">Mã voucher</th>
                <th className="px-4 py-3.5">Mức giảm</th>
                <th className="px-4 py-3.5">Tối thiểu</th>
                <th className="px-4 py-3.5">Hạn dùng</th>
                <th className="px-4 py-3.5">Trạng thái</th>
                <th className="px-4 py-3.5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/80">
              {vouchers
                .filter((v) => {
                  if (voucherStatusFilter !== 'all' && v.status !== voucherStatusFilter) return false;
                  return !q || v.code.toLowerCase().includes(q);
                })
                .map((v) => {
                  const badge = PROMO_STATUS_BADGE[v.status];
                  return (
                    <tr key={v.id} className="hover:bg-surface/40">
                      <td className="px-4 py-4 font-semibold text-ink">{v.code}</td>
                      <td className="px-4 py-4">
                        {v.discountType === 'percent'
                          ? `${v.discountValue}%`
                          : formatVND(v.discountValue)}
                      </td>
                      <td className="px-4 py-4">{formatVND(v.minOrderValue)}</td>
                      <td className="px-4 py-4 whitespace-nowrap">{formatDateVN(v.endDate)}</td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right whitespace-nowrap space-x-1.5">
                        <button
                          type="button"
                          onClick={() => setDetailVoucher(v)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-line text-xs font-semibold text-primary hover:bg-surface"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Chi tiết</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditVoucher(v)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-line text-xs font-semibold text-primary hover:bg-surface"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Sửa</span>
                        </button>
                        <form action={delVoucherSubmit} className="inline">
                          <input type="hidden" name="id" value={v.id} />
                          <button
                            type="submit"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-danger/30 text-danger text-xs font-semibold hover:bg-danger-soft/40"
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
      )}

      {/* TAB 2: CHƯƠNG TRÌNH KHUYẾN MÃI */}
      {activeTab === 'programs' && (
        <div className="bg-white rounded-2xl border border-line/80 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-ink-secondary font-semibold border-b border-line">
              <tr>
                <th className="px-4 py-3.5">Tên chương trình</th>
                <th className="px-4 py-3.5">Mô tả</th>
                <th className="px-4 py-3.5">Thời gian</th>
                <th className="px-4 py-3.5">Trạng thái</th>
                <th className="px-4 py-3.5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/80">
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
                      <td className="px-4 py-4 font-semibold text-ink">{p.name}</td>
                      <td className="px-4 py-4 text-ink-secondary">{p.description}</td>
                      <td className="px-4 py-4 text-xs whitespace-nowrap">
                        {formatDateVN(p.startDate)} – {formatDateVN(p.endDate)}
                      </td>
                      <td className="px-4 py-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right whitespace-nowrap space-x-1.5">
                        <button
                          type="button"
                          onClick={() => setDetailPromo(p)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-line text-xs font-semibold text-primary hover:bg-surface"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Chi tiết</span>
                        </button>
                        <form action={delPromoSubmit} className="inline">
                          <input type="hidden" name="id" value={p.id} />
                          <button
                            type="submit"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-danger/30 text-danger text-xs font-semibold hover:bg-danger-soft/40"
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
      )}

      {/* TAB 3: COMBO ƯU ĐÃI */}
      {activeTab === 'combos' && (
        <div className="bg-white rounded-2xl border border-line/80 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-ink-secondary font-semibold border-b border-line">
              <tr>
                <th className="px-4 py-3.5">Tên combo</th>
                <th className="px-4 py-3.5">Sản phẩm trong combo</th>
                <th className="px-4 py-3.5">Giá</th>
                <th className="px-4 py-3.5">Trạng thái</th>
                <th className="px-4 py-3.5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/80">
              {combos
                .filter(
                  (c) =>
                    !q || c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q)
                )
                .map((c) => (
                  <tr key={c.id} className="hover:bg-surface/40">
                    <td className="px-4 py-4 font-semibold text-ink">{c.name}</td>
                    <td className="px-4 py-4 text-xs text-ink-secondary">
                      {c.itemsText || c.description}
                    </td>
                    <td className="px-4 py-4 font-semibold whitespace-nowrap">
                      {formatVND(c.comboPrice)}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                          c.status === 'active'
                            ? 'bg-primary-soft/75 text-primary'
                            : 'bg-surface text-muted'
                        }`}
                      >
                        {c.status === 'active' ? 'Đang bán' : 'Tạm ẩn'}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right whitespace-nowrap space-x-1.5">
                      <button
                        type="button"
                        onClick={() => setDetailCombo(c)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-line text-xs font-semibold text-primary hover:bg-surface"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Chi tiết</span>
                      </button>
                      <form action={toggleComboSubmit} className="inline">
                        <input type="hidden" name="id" value={c.id} />
                        <button
                          type="submit"
                          className="px-2.5 py-1 rounded-lg border border-line text-xs font-semibold text-primary hover:bg-surface"
                        >
                          {c.status === 'active' ? 'Ẩn' : 'Bật bán'}
                        </button>
                      </form>
                      <form action={delComboSubmit} className="inline">
                        <input type="hidden" name="id" value={c.id} />
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-danger/30 text-danger text-xs font-semibold hover:bg-danger-soft/40"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Xóa</span>
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      {/* MODAL TẠO MỚI THEO TAB */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-line w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h3 className="text-lg font-bold text-ink">
                {activeTab === 'vouchers'
                  ? 'Thêm mã giảm giá'
                  : activeTab === 'programs'
                    ? 'Thêm chương trình khuyến mại'
                    : 'Thêm combo ưu đãi'}
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1 rounded-lg hover:bg-surface"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {activeTab === 'vouchers' && (
              <form action={voucherSubmit} className="grid gap-3 sm:grid-cols-2">
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                  Mã voucher *
                  <input
                    name="code"
                    required
                    placeholder="VD: GIAM30K"
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal uppercase"
                  />
                </label>
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                  Loại giảm *
                  <select
                    name="discountType"
                    defaultValue="fixed"
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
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
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                  />
                </label>
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                  Đơn tối thiểu (₫)
                  <input
                    name="minOrderValue"
                    type="number"
                    min="0"
                    defaultValue="0"
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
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
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                  />
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                    Bắt đầu *
                    <input
                      name="startDate"
                      type="date"
                      required
                      defaultValue="2026-12-08"
                      className="rounded-xl border border-line px-2.5 py-2 text-xs font-normal"
                    />
                  </label>
                  <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                    Kết thúc *
                    <input
                      name="endDate"
                      type="date"
                      required
                      defaultValue="2026-12-31"
                      className="rounded-xl border border-line px-2.5 py-2 text-xs font-normal"
                    />
                  </label>
                </div>
                <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 rounded-xl border border-line text-sm font-semibold"
                  >
                    Đóng
                  </button>
                  <button
                    type="submit"
                    disabled={voucherPending}
                    className="px-5 py-2 rounded-xl bg-primary text-white text-sm font-semibold"
                  >
                    {voucherPending ? 'Đang tạo…' : 'Tạo mã giảm giá'}
                  </button>
                </div>
              </form>
            )}

            {activeTab === 'programs' && (
              <form action={promoSubmit} className="grid gap-3 sm:grid-cols-2">
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                  Tên chương trình *
                  <input
                    name="name"
                    required
                    placeholder="VD: Mua 10 tặng 1"
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                  />
                </label>
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                  Loại ưu đãi *
                  <select
                    name="promoType"
                    defaultValue="buy_x_get_y"
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                  >
                    <option value="buy_x_get_y">Mua X tặng Y</option>
                    <option value="order_discount">Ưu đãi theo đơn</option>
                    <option value="product_discount">Giảm theo sản phẩm</option>
                  </select>
                </label>
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                  Sản phẩm áp dụng
                  <select
                    name="productId"
                    defaultValue=""
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                  >
                    <option value="">Tất cả sản phẩm</option>
                    {productOptions.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                    SL mua *
                    <input
                      name="buyQty"
                      type="number"
                      min="1"
                      defaultValue="10"
                      required
                      className="w-full rounded-xl border border-line px-3 py-2 text-sm font-normal"
                    />
                  </label>
                  <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                    SL tặng
                    <input
                      name="giftQty"
                      type="number"
                      min="0"
                      defaultValue="1"
                      className="w-full rounded-xl border border-line px-3 py-2 text-sm font-normal"
                    />
                  </label>
                </div>
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary sm:col-span-2">
                  Mô tả chi tiết *
                  <input
                    name="description"
                    required
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                  />
                </label>
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                  Ngày bắt đầu *
                  <input
                    name="startDate"
                    type="date"
                    required
                    defaultValue="2026-12-08"
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                  />
                </label>
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                  Ngày kết thúc *
                  <input
                    name="endDate"
                    type="date"
                    required
                    defaultValue="2026-12-31"
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                  />
                </label>
                <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 rounded-xl border border-line text-sm font-semibold"
                  >
                    Đóng
                  </button>
                  <button
                    type="submit"
                    disabled={promoPending}
                    className="px-5 py-2 rounded-xl bg-primary text-white text-sm font-semibold"
                  >
                    {promoPending ? 'Đang tạo…' : 'Tạo chương trình'}
                  </button>
                </div>
              </form>
            )}

            {activeTab === 'combos' && (
              <form action={comboSubmit} className="space-y-3">
                <input type="hidden" name="itemsJson" value={JSON.stringify(comboRows)} />
                <div className="grid sm:grid-cols-2 gap-3">
                  <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                    Mã combo *
                    <input
                      name="code"
                      required
                      placeholder="VD: CB004"
                      className="rounded-xl border border-line px-3 py-2 text-sm font-normal uppercase"
                    />
                  </label>
                  <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                    Tên combo *
                    <input
                      name="name"
                      required
                      className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                    />
                  </label>
                  <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                    Giá bán combo (₫) *
                    <input
                      name="comboPrice"
                      type="number"
                      min="1"
                      required
                      className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                    />
                  </label>
                  <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                    Khẩu phần
                    <input
                      name="servingNote"
                      defaultValue="3–5 người"
                      className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                    />
                  </label>
                </div>
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                  Mô tả combo *
                  <input
                    name="description"
                    required
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                  />
                </label>
                <div className="rounded-xl bg-surface p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span>Thành phần (Giá gốc ước tính: {formatVND(estimatedOriginal)})</span>
                    <button
                      type="button"
                      onClick={() =>
                        productOptions[0] &&
                        setComboRows((p) => [...p, { productId: productOptions[0].id, quantity: 1 }])
                      }
                      className="inline-flex items-center gap-1 text-primary"
                    >
                      <Plus className="w-3.5 h-3.5" /> Thêm sản phẩm
                    </button>
                  </div>
                  {comboRows.map((row, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <select
                        value={row.productId}
                        onChange={(e) => {
                          const pid = Number(e.target.value);
                          setComboRows((p) =>
                            p.map((x, i) => (i === idx ? { ...x, productId: pid } : x))
                          );
                        }}
                        className="flex-1 rounded-lg border border-line bg-white px-2.5 py-1.5 text-sm"
                      >
                        {productOptions.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({formatVND(p.price)})
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min="1"
                        value={row.quantity}
                        onChange={(e) => {
                          const qty = Math.max(1, Number(e.target.value) || 1);
                          setComboRows((p) =>
                            p.map((x, i) => (i === idx ? { ...x, quantity: qty } : x))
                          );
                        }}
                        className="w-20 rounded-lg border border-line bg-white px-2.5 py-1.5 text-sm"
                      />
                    </div>
                  ))}
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 rounded-xl border border-line text-sm font-semibold"
                  >
                    Đóng
                  </button>
                  <button
                    type="submit"
                    disabled={comboPending}
                    className="px-5 py-2 rounded-xl bg-primary text-white text-sm font-semibold"
                  >
                    {comboPending ? 'Đang tạo…' : 'Tạo combo'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* MODAL CHI TIẾT VOUCHER (Chuẩn Figma 761:6971) */}
      {detailVoucher && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-line w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h3 className="text-lg font-bold text-ink">Chi tiết mã giảm giá</h3>
              <button
                type="button"
                onClick={() => setDetailVoucher(null)}
                className="p-1 rounded-lg hover:bg-surface"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="rounded-xl bg-surface p-3 flex items-center justify-between">
              <strong className="font-mono text-base">{detailVoucher.code}</strong>
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  PROMO_STATUS_BADGE[detailVoucher.status].cls
                }`}
              >
                {PROMO_STATUS_BADGE[detailVoucher.status].label}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-xs text-muted block">Loại giảm</span>
                <strong>
                  {detailVoucher.discountType === 'fixed' ? 'Số tiền cố định' : 'Phần trăm'}
                </strong>
              </div>
              <div>
                <span className="text-xs text-muted block">Mức giảm</span>
                <strong>
                  {detailVoucher.discountType === 'percent'
                    ? `${detailVoucher.discountValue}%`
                    : formatVND(detailVoucher.discountValue)}
                </strong>
              </div>
              <div>
                <span className="text-xs text-muted block">Đơn tối thiểu</span>
                <strong>{formatVND(detailVoucher.minOrderValue)}</strong>
              </div>
              <div>
                <span className="text-xs text-muted block">Lượt đã dùng</span>
                <strong>
                  {detailVoucher.usedCount} / {detailVoucher.usageLimit} lượt
                </strong>
              </div>
              <div>
                <span className="text-xs text-muted block">Ngày bắt đầu</span>
                <strong>{formatDateVN(detailVoucher.startDate)}</strong>
              </div>
              <div>
                <span className="text-xs text-muted block">Hạn dùng</span>
                <strong>{formatDateVN(detailVoucher.endDate)}</strong>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDetailVoucher(null)}
                className="px-4 py-2 rounded-xl border border-line text-sm font-semibold"
              >
                Đóng
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = detailVoucher;
                  setDetailVoucher(null);
                  setEditVoucher(target);
                }}
                className="px-4 py-2 rounded-xl bg-primary text-white text-sm font-semibold"
              >
                Chỉnh sửa
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL SỬA VOUCHER */}
      {editVoucher && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-line w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h3 className="text-lg font-bold text-ink">Sửa mã {editVoucher.code}</h3>
              <button
                type="button"
                onClick={() => setEditVoucher(null)}
                className="p-1 rounded-lg hover:bg-surface"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form action={editVoucherSubmit} className="grid gap-3 sm:grid-cols-2">
              <input type="hidden" name="id" value={editVoucher.id} />
              <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                Loại giảm
                <select
                  name="discountType"
                  defaultValue={editVoucher.discountType}
                  className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                >
                  <option value="fixed">Số tiền cố định</option>
                  <option value="percent">Phần trăm</option>
                </select>
              </label>
              <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                Mức giảm
                <input
                  name="discountValue"
                  type="number"
                  min="1"
                  defaultValue={editVoucher.discountValue}
                  required
                  className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                />
              </label>
              <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                Đơn tối thiểu
                <input
                  name="minOrderValue"
                  type="number"
                  min="0"
                  defaultValue={editVoucher.minOrderValue}
                  className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                />
              </label>
              <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                Giới hạn lượt
                <input
                  name="usageLimit"
                  type="number"
                  min="1"
                  defaultValue={editVoucher.usageLimit}
                  required
                  className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                />
              </label>
              <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                Ngày bắt đầu
                <input
                  name="startDate"
                  type="date"
                  defaultValue={editVoucher.startDate}
                  required
                  className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                />
              </label>
              <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                Hạn dùng
                <input
                  name="endDate"
                  type="date"
                  defaultValue={editVoucher.endDate}
                  required
                  className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                />
              </label>
              {editVoucherState && (
                <p role="status" className="sm:col-span-2 text-xs font-medium text-primary">
                  {editVoucherState.message}
                </p>
              )}
              <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditVoucher(null)}
                  className="px-4 py-2 rounded-xl border border-line text-sm font-semibold"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={editVoucherPending}
                  className="px-5 py-2 rounded-xl bg-primary text-white text-sm font-semibold"
                >
                  {editVoucherPending ? 'Đang lưu…' : 'Lưu thay đổi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL CHI TIẾT CHƯƠNG TRÌNH KM & COMBO */}
      {detailPromo && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-line w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h3 className="text-lg font-bold text-ink">Chi tiết chương trình khuyến mại</h3>
              <button
                type="button"
                onClick={() => setDetailPromo(null)}
                className="p-1 rounded-lg hover:bg-surface"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2 text-sm">
              <div className="font-bold text-base">{detailPromo.name}</div>
              <p className="text-ink-secondary">{detailPromo.description}</p>
              <div>
                <span className="text-xs text-muted">Sản phẩm áp dụng:</span>{' '}
                <strong>{detailPromo.productName ?? 'Toàn bộ sản phẩm'}</strong>
              </div>
              <div>
                <span className="text-xs text-muted">Thời gian:</span>{' '}
                <strong>
                  {formatDateVN(detailPromo.startDate)} – {formatDateVN(detailPromo.endDate)}
                </strong>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setDetailPromo(null)}
                className="px-4 py-2 rounded-xl bg-primary text-white text-sm font-semibold"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {detailCombo && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-line w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h3 className="text-lg font-bold text-ink">Chi tiết combo ưu đãi</h3>
              <button
                type="button"
                onClick={() => setDetailCombo(null)}
                className="p-1 rounded-lg hover:bg-surface"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2 text-sm">
              <div className="font-bold text-base">
                {detailCombo.name} ({detailCombo.code})
              </div>
              <div>
                <span className="text-xs text-muted">Giá combo:</span>{' '}
                <strong className="text-primary">{formatVND(detailCombo.comboPrice)}</strong>{' '}
                <span className="text-xs line-through text-muted">
                  {formatVND(detailCombo.originalPrice)}
                </span>
              </div>
              <div>
                <span className="text-xs text-muted">Thành phần:</span>{' '}
                <strong>{detailCombo.itemsText}</strong>
              </div>
              <p className="text-ink-secondary text-xs pt-1">{detailCombo.description}</p>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setDetailCombo(null)}
                className="px-4 py-2 rounded-xl bg-primary text-white text-sm font-semibold"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
