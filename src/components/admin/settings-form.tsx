'use client';

import { useActionState, useState } from 'react';
import {
  saveStoreSettingsAction,
  type ConfigActionResult,
  type StoreSettingsData,
} from '@/actions/admin/site-config';
import { formatVND } from '@/lib/format';
import { Save } from 'lucide-react';

export function SettingsForm({ initial }: { initial: StoreSettingsData }) {
  const [activeTab, setActiveTab] = useState<'general' | 'payment'>('general');
  const [notifyCount, setNotifyCount] = useState<number>(() => {
    const n = initial.notifications;
    return [n.newOrder, n.pendingReminder, n.lowStock, n.weeklyReport].filter(Boolean).length;
  });
  const [shippingFeePreview, setShippingFeePreview] = useState(initial.defaultShippingFee);
  const [thresholdPreview, setThresholdPreview] = useState(initial.freeShippingThreshold);

  const [state, submit, pending] = useActionState<ConfigActionResult | null, FormData>(
    saveStoreSettingsAction,
    null
  );

  const recountNotifications = (form: HTMLFormElement | null) => {
    if (!form) return;
    const keys = [
      'notify_newOrder',
      'notify_pendingReminder',
      'notify_lowStock',
      'notify_weeklyReport',
    ];
    const count = keys.filter((k) => {
      const el = form.elements.namedItem(k) as HTMLInputElement | null;
      return Boolean(el?.checked);
    }).length;
    setNotifyCount(count);
  };

  return (
    <form
      action={submit}
      onChange={(e) => recountNotifications(e.currentTarget)}
      className="space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-ink">
            {activeTab === 'general' ? 'Cài đặt hệ thống' : 'Thanh toán & Giao hàng'}
          </h1>
          <p className="text-sm text-muted mt-1">
            {activeTab === 'general'
              ? 'Quản lý thông tin cửa hàng và các thông báo hệ thống.'
              : 'Quản lý thanh toán khi nhận hàng và giao hàng thủ công.'}
          </p>
        </div>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{pending ? 'Đang lưu…' : 'Lưu thay đổi'}</span>
        </button>
      </div>

      {/* 2-Tab Bar chuẩn Figma 840:11746 & 841:11837 */}
      <div className="bg-white rounded-2xl border border-line/80 p-1.5 grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={() => setActiveTab('general')}
          className={`py-2.5 px-4 rounded-xl text-center transition-colors ${
            activeTab === 'general'
              ? 'bg-primary-soft/75 text-primary'
              : 'text-ink-secondary hover:bg-surface'
          }`}
        >
          <div className="text-sm font-semibold">Cấu hình chung</div>
          <div className="text-[11px] opacity-80">Thông tin vận hành cửa hàng</div>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('payment')}
          className={`py-2.5 px-4 rounded-xl text-center transition-colors ${
            activeTab === 'payment'
              ? 'bg-primary-soft/75 text-primary'
              : 'text-ink-secondary hover:bg-surface'
          }`}
        >
          <div className="text-sm font-semibold">Thanh toán &amp; Giao hàng</div>
          <div className="text-[11px] opacity-80">COD và giao hàng thủ công</div>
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

      {/* TAB 1: CẤU HÌNH CHUNG (840:11746) */}
      <div className={activeTab === 'general' ? 'grid lg:grid-cols-3 gap-5 items-start' : 'hidden'}>
        <div className="lg:col-span-2 space-y-5">
          <section className="bg-white rounded-2xl border border-line/80 p-6 space-y-4">
            <div className="border-b border-line pb-3">
              <h2 className="text-lg font-bold text-ink">Thông tin cửa hàng</h2>
              <p className="text-xs text-muted">Cập nhật thông tin hiển thị trên hệ thống</p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                Tên cửa hàng
                <input
                  name="storeName"
                  defaultValue={initial.storeName}
                  className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                />
              </label>
              <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                Số điện thoại
                <input
                  name="phone"
                  defaultValue={initial.phone}
                  className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                />
              </label>
              <label className="grid gap-1 text-xs font-semibold text-ink-secondary sm:col-span-2">
                Địa chỉ cửa hàng
                <input
                  name="address"
                  defaultValue={initial.address}
                  className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                />
              </label>
              <label className="grid gap-1 text-xs font-semibold text-ink-secondary sm:col-span-2">
                Khẩu hiệu (Tagline)
                <input
                  name="tagline"
                  defaultValue={initial.tagline}
                  className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                />
              </label>
            </div>
          </section>

          <section className="bg-white rounded-2xl border border-line/80 p-6 space-y-4">
            <div className="border-b border-line pb-3">
              <h2 className="text-lg font-bold text-ink">Nhận diện cửa hàng</h2>
              <p className="text-xs text-muted">Logo được dùng để nhận diện cửa hàng</p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <img
                  src={initial.logoUrl || '/images/logo-nemchua36.png'}
                  alt="Logo Nem Chua 36"
                  className="h-12 w-auto object-contain"
                />
                <span className="text-xs text-muted">PNG hoặc JPG · tối đa 2 MB</span>
              </div>
              <span className="px-3 py-1.5 rounded-xl bg-surface text-xs font-semibold text-ink-secondary">
                Đang dùng logo chuẩn Nem Chua 36
              </span>
            </div>
          </section>
        </div>

        {/* Thông báo hệ thống (Cột phải chuẩn Figma 840:11746) */}
        <section className="bg-white rounded-2xl border border-line/80 p-6 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-ink">Thông báo hệ thống</h2>
            <p className="text-xs text-muted">Chọn các thông báo bạn muốn nhận</p>
          </div>

          <div className="rounded-xl bg-primary-soft/75 px-4 py-2.5 text-sm font-semibold text-primary text-center">
            {notifyCount} / 4 loại thông báo đang bật
          </div>

          <div className="divide-y divide-line/80">
            {[
              {
                name: 'notify_newOrder',
                label: 'Đơn hàng mới',
                desc: 'Khi khách tạo đơn hàng',
                checked: initial.notifications.newOrder,
              },
              {
                name: 'notify_pendingReminder',
                label: 'Đơn hàng cần xử lý',
                desc: 'Nhắc khi đơn chờ xác nhận',
                checked: initial.notifications.pendingReminder,
              },
              {
                name: 'notify_lowStock',
                label: 'Cập nhật tồn kho',
                desc: 'Khi sản phẩm sắp hết hàng',
                checked: initial.notifications.lowStock,
              },
              {
                name: 'notify_weeklyReport',
                label: 'Báo cáo định kỳ',
                desc: 'Tổng hợp hoạt động mỗi tuần',
                checked: initial.notifications.weeklyReport,
              },
            ].map((item) => (
              <label
                key={item.name}
                className="flex items-center justify-between gap-3 py-3 cursor-pointer"
              >
                <div>
                  <div className="text-sm font-semibold text-ink">{item.label}</div>
                  <div className="text-xs text-muted">{item.desc}</div>
                </div>
                <input
                  type="checkbox"
                  name={item.name}
                  defaultChecked={item.checked}
                  className="w-4 h-4 accent-primary"
                />
              </label>
            ))}
          </div>
        </section>
      </div>

      {/* TAB 2: THANH TOÁN & GIAO HÀNG (841:11837) */}
      <div className={activeTab === 'payment' ? 'grid lg:grid-cols-2 gap-5' : 'hidden'}>
        <section className="bg-white rounded-2xl border border-line/80 p-6 space-y-4">
          <div className="border-b border-line pb-3">
            <h2 className="text-lg font-bold text-ink">Thanh toán</h2>
            <p className="text-xs text-muted">Phương thức áp dụng cho đơn hàng trên website.</p>
          </div>

          <label className="flex items-center justify-between gap-3 rounded-xl bg-surface p-4 cursor-pointer">
            <div>
              <div className="text-xs text-muted">Phương thức thanh toán</div>
              <div className="font-semibold text-sm text-ink mt-0.5">
                Thanh toán khi nhận hàng (COD)
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="px-2.5 py-0.5 rounded-full bg-primary-soft/80 text-primary text-xs font-semibold">
                Đang áp dụng
              </span>
              <input
                type="checkbox"
                name="codEnabled"
                defaultChecked={initial.codEnabled}
                className="w-4 h-4 accent-primary"
              />
            </div>
          </label>

          <div className="text-xs text-ink-secondary">
            <strong>Xác nhận thu tiền:</strong> Xác nhận đã thu tiền trong chi tiết đơn hàng.
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-line/80 p-6 space-y-4">
          <div className="border-b border-line pb-3">
            <h2 className="text-lg font-bold text-ink">Giao hàng</h2>
            <p className="text-xs text-muted">Cách xử lý giao hàng cho các đơn đặt trên website.</p>
          </div>

          <label className="flex items-center justify-between gap-3 rounded-xl bg-surface p-4 cursor-pointer">
            <div>
              <div className="text-xs text-muted">Phương thức giao hàng</div>
              <div className="font-semibold text-sm text-ink mt-0.5">Giao hàng thủ công</div>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="px-2.5 py-0.5 rounded-full bg-white border border-line text-ink-secondary text-xs font-medium">
                Không dùng đơn vị vận chuyển
              </span>
              <input
                type="checkbox"
                name="manualShippingEnabled"
                defaultChecked={initial.manualShippingEnabled}
                className="w-4 h-4 accent-primary"
              />
            </div>
          </label>

          <div className="grid sm:grid-cols-2 gap-3 pt-1 items-end">
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
              <span className="whitespace-nowrap">Phí ship chuẩn ({formatVND(shippingFeePreview)})</span>
              <input
                name="defaultShippingFee"
                type="number"
                min="0"
                step="1000"
                defaultValue={initial.defaultShippingFee}
                onChange={(e) => setShippingFeePreview(Number(e.target.value) || 0)}
                className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
              <span className="whitespace-nowrap">Ngưỡng Freeship ({formatVND(thresholdPreview)})</span>
              <input
                name="freeShippingThreshold"
                type="number"
                min="0"
                step="1000"
                defaultValue={initial.freeShippingThreshold}
                onChange={(e) => setThresholdPreview(Number(e.target.value) || 0)}
                className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
              />
            </label>
          </div>
        </section>
      </div>
    </form>
  );
}
