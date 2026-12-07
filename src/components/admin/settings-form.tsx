'use client';

import { useActionState } from 'react';
import {
  saveStoreSettingsAction,
  type ConfigActionResult,
  type StoreSettingsData,
} from '@/actions/admin/site-config';
import { Save } from 'lucide-react';

export function SettingsForm({ initial }: { initial: StoreSettingsData }) {
  const [state, submit, pending] = useActionState<ConfigActionResult | null, FormData>(
    saveStoreSettingsAction,
    null
  );

  return (
    <form action={submit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-ink">Cài đặt hệ thống</h1>
          <p className="text-sm text-muted mt-1">
            Quản lý thông tin cửa hàng, thông báo và cấu hình Thanh toán COD / Giao hàng
          </p>
        </div>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{pending ? 'Đang lưu…' : 'Lưu cài đặt'}</span>
        </button>
      </div>

      {state && (
        <div
          role="status"
          className={`rounded-xl px-4 py-3 text-sm font-medium border ${
            state.ok
              ? 'bg-success-soft/60 border-success/30 text-[#146C0B]'
              : 'bg-danger-soft/60 border-danger/30 text-danger-dark'
          }`}
        >
          {state.message}
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Cấu hình chung */}
        <section className="bg-white rounded-2xl border border-line p-6 space-y-5">
          <h2 className="text-lg font-bold text-ink border-b border-line pb-3">
            Cấu hình chung &amp; Thông báo
          </h2>

          <div className="grid gap-4">
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
              Tên thương hiệu cửa hàng
              <input
                name="storeName"
                defaultValue={initial.storeName}
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
              Khẩu hiệu (Tagline)
              <input
                name="tagline"
                defaultValue={initial.tagline}
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              />
            </label>
          </div>

          <div className="space-y-3 pt-2">
            <div className="text-xs font-bold uppercase text-muted">Thông báo hệ thống</div>
            {[
              {
                name: 'notify_newOrder',
                label: 'Đơn hàng mới',
                desc: 'Thông báo ngay khi khách hàng tạo đơn trực tuyến',
                checked: initial.notifications.newOrder,
              },
              {
                name: 'notify_pendingReminder',
                label: 'Đơn hàng cần xử lý',
                desc: 'Nhắc nhở khi còn đơn đang ở trạng thái Chờ xác nhận',
                checked: initial.notifications.pendingReminder,
              },
              {
                name: 'notify_lowStock',
                label: 'Cảnh báo tồn kho & hạn dùng',
                desc: 'Cảnh báo khi sản phẩm dưới mức tối thiểu hoặc lô sắp hết hạn',
                checked: initial.notifications.lowStock,
              },
              {
                name: 'notify_weeklyReport',
                label: 'Báo cáo định kỳ',
                desc: 'Tổng hợp doanh thu và đơn hàng hằng tuần',
                checked: initial.notifications.weeklyReport,
              },
            ].map((item) => (
              <label
                key={item.name}
                className="flex items-start justify-between gap-3 rounded-xl border border-line p-3 cursor-pointer hover:bg-surface/40"
              >
                <div>
                  <div className="text-sm font-semibold text-ink">{item.label}</div>
                  <div className="text-xs text-muted">{item.desc}</div>
                </div>
                <input
                  type="checkbox"
                  name={item.name}
                  defaultChecked={item.checked}
                  className="w-4 h-4 mt-1 accent-primary"
                />
              </label>
            ))}
          </div>
        </section>

        {/* Thanh toán & Giao hàng */}
        <section className="bg-white rounded-2xl border border-line p-6 space-y-5">
          <h2 className="text-lg font-bold text-ink border-b border-line pb-3">
            Thanh toán &amp; Giao hàng
          </h2>

          <div className="grid gap-4">
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
              Phí giao hàng tiêu chuẩn (₫)
              <input
                name="defaultShippingFee"
                type="number"
                min="0"
                step="1000"
                defaultValue={initial.defaultShippingFee}
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
              Ngưỡng miễn phí vận chuyển (₫)
              <input
                name="freeShippingThreshold"
                type="number"
                min="0"
                step="1000"
                defaultValue={initial.freeShippingThreshold}
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              />
            </label>
          </div>

          <div className="space-y-3 pt-2">
            <label className="flex items-start justify-between gap-3 rounded-xl border border-line p-3.5 cursor-pointer hover:bg-surface/40">
              <div>
                <div className="text-sm font-semibold text-ink">
                  Thanh toán khi nhận hàng (COD)
                </div>
                <div className="text-xs text-muted">
                  Khách thanh toán trực tiếp cho nhân viên giao hàng và Admin xác nhận thu tiền trong
                  chi tiết đơn.
                </div>
              </div>
              <input
                type="checkbox"
                name="codEnabled"
                defaultChecked={initial.codEnabled}
                className="w-4 h-4 mt-1 accent-primary"
              />
            </label>

            <label className="flex items-start justify-between gap-3 rounded-xl border border-line p-3.5 cursor-pointer hover:bg-surface/40">
              <div>
                <div className="text-sm font-semibold text-ink">Giao hàng thủ công</div>
                <div className="text-xs text-muted">
                  Cửa hàng chủ động đóng gói giữ lạnh và cập nhật trạng thái giao hàng trực tiếp.
                </div>
              </div>
              <input
                type="checkbox"
                name="manualShippingEnabled"
                defaultChecked={initial.manualShippingEnabled}
                className="w-4 h-4 mt-1 accent-primary"
              />
            </label>
          </div>
        </section>
      </div>
    </form>
  );
}
