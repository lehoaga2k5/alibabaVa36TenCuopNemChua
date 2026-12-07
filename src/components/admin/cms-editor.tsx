'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import {
  saveCmsHomeBlocksAction,
  type CmsHomeBlocks,
  type ConfigActionResult,
} from '@/actions/admin/site-config';
import { ExternalLink, Save } from 'lucide-react';

export function CmsEditor({ initialConfig }: { initialConfig: CmsHomeBlocks }) {
  const [state, submit, pending] = useActionState<ConfigActionResult | null, FormData>(
    saveCmsHomeBlocksAction,
    null
  );

  return (
    <form action={submit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-ink">Quản trị nội dung Website (CMS)</h1>
          <p className="text-sm text-muted mt-1">
            Bật/tắt và chỉnh sửa trực tiếp 6 khối hiển thị trên Trang chủ Storefront
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink hover:bg-surface"
          >
            <span>Xem Trang chủ</span>
            <ExternalLink className="w-4 h-4" />
          </Link>
          <button
            type="submit"
            disabled={pending}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{pending ? 'Đang lưu CMS…' : 'Lưu cấu hình 6 khối'}</span>
          </button>
        </div>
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
        {/* Khối 1: Banner đầu trang */}
        <section className="bg-white rounded-2xl border border-line p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <div>
              <span className="text-xs font-bold uppercase text-primary">Khối 1 · Nguồn CMS</span>
              <h2 className="text-lg font-bold text-ink">Banner đầu trang</h2>
            </div>
            <label className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer">
              <input
                type="checkbox"
                name="banner_enabled"
                defaultChecked={initialConfig.banner.enabled}
                className="w-4 h-4 accent-primary"
              />
              <span>Hiển thị</span>
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
              Nhãn giới thiệu
              <input
                name="banner_badge"
                defaultValue={initialConfig.banner.badge}
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
              Tiêu đề chính
              <input
                name="banner_title"
                defaultValue={initialConfig.banner.title}
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary sm:col-span-2">
              Dòng phụ (Subtitle)
              <input
                name="banner_subtitle"
                defaultValue={initialConfig.banner.subtitle}
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary sm:col-span-2">
              Mô tả ngắn
              <textarea
                name="banner_description"
                rows={2}
                defaultValue={initialConfig.banner.description}
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
              Nút chính (Primary CTA)
              <input
                name="banner_primaryCta"
                defaultValue={initialConfig.banner.primaryCta}
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
              Nút phụ (Secondary CTA)
              <input
                name="banner_secondaryCta"
                defaultValue={initialConfig.banner.secondaryCta}
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              />
            </label>
          </div>
        </section>

        {/* Khối 2: Sản phẩm bán chạy */}
        <section className="bg-white rounded-2xl border border-line p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <div>
              <span className="text-xs font-bold uppercase text-primary">Khối 2 · Nguồn Sản phẩm</span>
              <h2 className="text-lg font-bold text-ink">Sản phẩm bán chạy</h2>
            </div>
            <label className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer">
              <input
                type="checkbox"
                name="bestSellers_enabled"
                defaultChecked={initialConfig.bestSellers.enabled}
                className="w-4 h-4 accent-primary"
              />
              <span>Hiển thị</span>
            </label>
          </div>

          <div className="grid gap-3">
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
              Tiêu đề khối
              <input
                name="bestSellers_title"
                defaultValue={initialConfig.bestSellers.title}
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
              Mô tả ngắn
              <input
                name="bestSellers_subtitle"
                defaultValue={initialConfig.bestSellers.subtitle}
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              />
            </label>
            <p className="text-xs text-muted bg-surface/70 rounded-xl p-3">
              Dữ liệu sản phẩm tự động lấy các mặt hàng gắn cờ <code>isBestSeller</code> từ bảng{' '}
              <code>products</code>.
            </p>
          </div>
        </section>

        {/* Khối 3: Combo & Ưu đãi */}
        <section className="bg-white rounded-2xl border border-line p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <div>
              <span className="text-xs font-bold uppercase text-primary">Khối 3 · Nguồn Khuyến mãi</span>
              <h2 className="text-lg font-bold text-ink">Combo &amp; Ưu đãi</h2>
            </div>
            <label className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer">
              <input
                type="checkbox"
                name="combos_enabled"
                defaultChecked={initialConfig.combos.enabled}
                className="w-4 h-4 accent-primary"
              />
              <span>Hiển thị</span>
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary sm:col-span-2">
              Tiêu đề khối
              <input
                name="combos_title"
                defaultValue={initialConfig.combos.title}
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
              Mã voucher nổi bật
              <input
                name="combos_voucherHighlight"
                defaultValue={initialConfig.combos.voucherHighlight}
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal uppercase"
              />
            </label>
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
              Thông điệp ưu đãi
              <input
                name="combos_voucherText"
                defaultValue={initialConfig.combos.voucherText}
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              />
            </label>
          </div>
        </section>

        {/* Khối 4: Tinh hoa đặc sản xứ Thanh */}
        <section className="bg-white rounded-2xl border border-line p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <div>
              <span className="text-xs font-bold uppercase text-primary">Khối 4 · Nguồn Sản phẩm</span>
              <h2 className="text-lg font-bold text-ink">Tinh hoa đặc sản xứ Thanh</h2>
            </div>
            <label className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer">
              <input
                type="checkbox"
                name="specialties_enabled"
                defaultChecked={initialConfig.specialties.enabled}
                className="w-4 h-4 accent-primary"
              />
              <span>Hiển thị</span>
            </label>
          </div>

          <div className="grid gap-3">
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
              Tiêu đề khối
              <input
                name="specialties_title"
                defaultValue={initialConfig.specialties.title}
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
              Mô tả khối
              <input
                name="specialties_subtitle"
                defaultValue={initialConfig.specialties.subtitle}
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              />
            </label>
          </div>
        </section>

        {/* Khối 5: Đánh giá khách hàng */}
        <section className="bg-white rounded-2xl border border-line p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <div>
              <span className="text-xs font-bold uppercase text-primary">Khối 5 · Nguồn Đánh giá</span>
              <h2 className="text-lg font-bold text-ink">Đánh giá khách hàng</h2>
            </div>
            <label className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer">
              <input
                type="checkbox"
                name="testimonials_enabled"
                defaultChecked={initialConfig.testimonials.enabled}
                className="w-4 h-4 accent-primary"
              />
              <span>Hiển thị</span>
            </label>
          </div>

          <div className="grid gap-3">
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
              Tiêu đề khối
              <input
                name="testimonials_title"
                defaultValue={initialConfig.testimonials.title}
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
              Mô tả khối
              <input
                name="testimonials_subtitle"
                defaultValue={initialConfig.testimonials.subtitle}
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              />
            </label>
          </div>
        </section>

        {/* Khối 6: Chân trang (Footer) */}
        <section className="bg-white rounded-2xl border border-line p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <div>
              <span className="text-xs font-bold uppercase text-primary">Khối 6 · Nguồn CMS</span>
              <h2 className="text-lg font-bold text-ink">Chân trang &amp; Liên hệ</h2>
            </div>
            <label className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer">
              <input
                type="checkbox"
                name="footer_enabled"
                defaultChecked={initialConfig.footer.enabled}
                className="w-4 h-4 accent-primary"
              />
              <span>Hiển thị</span>
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary sm:col-span-2">
              Địa chỉ cửa hàng
              <input
                name="footer_address"
                defaultValue={initialConfig.footer.address}
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
              Số điện thoại
              <input
                name="footer_phone"
                defaultValue={initialConfig.footer.phone}
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
              Email liên hệ
              <input
                name="footer_email"
                defaultValue={initialConfig.footer.email}
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="grid gap-1 text-xs font-semibold text-ink-secondary sm:col-span-2">
              Giờ mở cửa hỗ trợ
              <input
                name="footer_hours"
                defaultValue={initialConfig.footer.hours}
                className="rounded-lg border border-line px-3 py-2 text-sm font-normal"
              />
            </label>
          </div>
        </section>
      </div>
    </form>
  );
}
