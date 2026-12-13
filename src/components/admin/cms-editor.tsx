'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import {
  saveCmsHomeBlocksAction,
  type CmsHomeBlocks,
  type ConfigActionResult,
} from '@/actions/admin/site-config';
import { ExternalLink, Save, X } from 'lucide-react';

type BlockKey =
  | 'banner'
  | 'bestSellers'
  | 'combos'
  | 'specialties'
  | 'testimonials'
  | 'footer';

export function CmsEditor({ initialConfig }: { initialConfig: CmsHomeBlocks }) {
  const [config, setConfig] = useState<CmsHomeBlocks>(initialConfig);
  const [editingKey, setEditingKey] = useState<BlockKey | null>(null);

  const [state, submit, pending] = useActionState<ConfigActionResult | null, FormData>(
    saveCmsHomeBlocksAction,
    null
  );

  const rows: {
    index: number;
    key: BlockKey;
    title: string;
    desc: string;
    source: string;
    enabled: boolean;
  }[] = [
    {
      index: 1,
      key: 'banner',
      title: 'Banner đầu trang',
      desc: 'Ảnh, tiêu đề, mô tả và hai nút hành động',
      source: 'Nội dung website',
      enabled: config.banner.enabled,
    },
    {
      index: 2,
      key: 'bestSellers',
      title: 'Sản phẩm bán chạy',
      desc: 'Tiêu đề và danh sách sản phẩm bán chạy',
      source: 'Sản phẩm',
      enabled: config.bestSellers.enabled,
    },
    {
      index: 3,
      key: 'combos',
      title: 'Combo & ưu đãi',
      desc: 'Combo nổi bật, mã giảm giá và thông điệp quảng bá',
      source: 'Khuyến mãi',
      enabled: config.combos.enabled,
    },
    {
      index: 4,
      key: 'specialties',
      title: 'Tinh hoa đặc sản xứ Thanh',
      desc: 'Tiêu đề khối và bộ sưu tập đặc sản',
      source: 'Sản phẩm',
      enabled: config.specialties.enabled,
    },
    {
      index: 5,
      key: 'testimonials',
      title: 'Đánh giá khách hàng',
      desc: 'Chọn và hiển thị các đánh giá tiêu biểu trên trang chủ',
      source: 'Đánh giá',
      enabled: config.testimonials.enabled,
    },
    {
      index: 6,
      key: 'footer',
      title: 'Chân trang',
      desc: 'Địa chỉ, số điện thoại, email và giờ mở cửa',
      source: 'Nội dung website',
      enabled: config.footer.enabled,
    },
  ];

  const toggleBlock = (key: BlockKey) => {
    setConfig((prev) => ({
      ...prev,
      [key]: { ...prev[key], enabled: !prev[key].enabled },
    }));
  };

  return (
    <form action={submit} className="space-y-5">
      {/* Hidden inputs đồng bộ state 6 khối để luôn lưu đầy đủ xuống DB */}
      <input type="hidden" name="banner_enabled" value={config.banner.enabled ? 'true' : 'false'} />
      <input type="hidden" name="banner_badge" value={config.banner.badge} />
      <input type="hidden" name="banner_title" value={config.banner.title} />
      <input type="hidden" name="banner_subtitle" value={config.banner.subtitle} />
      <input type="hidden" name="banner_description" value={config.banner.description} />
      <input type="hidden" name="banner_primaryCta" value={config.banner.primaryCta} />
      <input type="hidden" name="banner_secondaryCta" value={config.banner.secondaryCta} />

      <input
        type="hidden"
        name="bestSellers_enabled"
        value={config.bestSellers.enabled ? 'true' : 'false'}
      />
      <input type="hidden" name="bestSellers_title" value={config.bestSellers.title} />
      <input type="hidden" name="bestSellers_subtitle" value={config.bestSellers.subtitle} />

      <input type="hidden" name="combos_enabled" value={config.combos.enabled ? 'true' : 'false'} />
      <input type="hidden" name="combos_title" value={config.combos.title} />
      <input type="hidden" name="combos_voucherHighlight" value={config.combos.voucherHighlight} />
      <input type="hidden" name="combos_voucherText" value={config.combos.voucherText} />

      <input
        type="hidden"
        name="specialties_enabled"
        value={config.specialties.enabled ? 'true' : 'false'}
      />
      <input type="hidden" name="specialties_title" value={config.specialties.title} />
      <input type="hidden" name="specialties_subtitle" value={config.specialties.subtitle} />

      <input
        type="hidden"
        name="testimonials_enabled"
        value={config.testimonials.enabled ? 'true' : 'false'}
      />
      <input type="hidden" name="testimonials_title" value={config.testimonials.title} />
      <input type="hidden" name="testimonials_subtitle" value={config.testimonials.subtitle} />

      <input type="hidden" name="footer_enabled" value={config.footer.enabled ? 'true' : 'false'} />
      <input type="hidden" name="footer_address" value={config.footer.address} />
      <input type="hidden" name="footer_phone" value={config.footer.phone} />
      <input type="hidden" name="footer_email" value={config.footer.email} />
      <input type="hidden" name="footer_hours" value={config.footer.hours} />

      {/* Header chuẩn Figma 841:12146 */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold text-ink">Các khối trên trang chủ</h1>
          <span className="px-3 py-1 rounded-full bg-surface text-xs font-semibold text-ink-secondary">
            6 khối
          </span>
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

      {/* Bảng 6 khối chuẩn Figma 841:12146 */}
      <div className="bg-white rounded-2xl border border-line/80 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-ink-secondary font-semibold border-b border-line">
            <tr>
              <th className="py-4 px-5">Khối nội dung</th>
              <th className="py-4 px-5">Nguồn dữ liệu</th>
              <th className="py-4 px-5">Hiển thị</th>
              <th className="py-4 px-5 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/80">
            {rows.map((row) => (
              <tr key={row.key} className="hover:bg-surface/40">
                <td className="py-4 px-5">
                  <div className="flex items-start gap-3.5">
                    <span className="w-7 h-7 rounded-lg bg-surface text-ink-secondary text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {row.index}
                    </span>
                    <div>
                      <div className="font-bold text-ink">{row.title}</div>
                      <div className="text-xs text-muted mt-0.5">{row.desc}</div>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-5 text-ink-secondary whitespace-nowrap">{row.source}</td>
                <td className="py-4 px-5 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => toggleBlock(row.key)}
                    className="inline-flex items-center gap-2.5"
                    aria-pressed={row.enabled}
                  >
                    <span
                      className={`w-10 h-5 rounded-full relative transition-colors ${
                        row.enabled ? 'bg-primary' : 'bg-line'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full bg-white absolute top-0.5 transition-transform ${
                          row.enabled ? 'left-5' : 'left-0.5'
                        }`}
                      />
                    </span>
                    <span className="text-xs font-medium text-ink">
                      {row.enabled ? 'Đang hiển thị' : 'Đang ẩn'}
                    </span>
                  </button>
                </td>
                <td className="py-4 px-5 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => setEditingKey(row.key)}
                    className="px-4 py-1.5 rounded-lg border border-primary/50 text-primary text-xs font-semibold hover:bg-primary-soft/30"
                  >
                    Chỉnh sửa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Chỉnh sửa chi tiết khối (kèm Textarea chống cắt chữ) */}
      {editingKey && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-line w-full max-w-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h3 className="text-xl font-bold text-ink">
                Chỉnh sửa: {rows.find((r) => r.key === editingKey)?.title}
              </h3>
              <button
                type="button"
                onClick={() => setEditingKey(null)}
                className="p-1.5 rounded-lg hover:bg-surface"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {editingKey === 'banner' && (
              <div className="grid sm:grid-cols-2 gap-3">
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                  Nhãn giới thiệu
                  <input
                    value={config.banner.badge}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, banner: { ...p.banner, badge: e.target.value } }))
                    }
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                  />
                </label>
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                  Tiêu đề chính
                  <input
                    value={config.banner.title}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, banner: { ...p.banner, title: e.target.value } }))
                    }
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                  />
                </label>
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary sm:col-span-2">
                  Dòng phụ
                  <input
                    value={config.banner.subtitle}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        banner: { ...p.banner, subtitle: e.target.value },
                      }))
                    }
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                  />
                </label>
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary sm:col-span-2">
                  Mô tả ngắn
                  <textarea
                    rows={3}
                    value={config.banner.description}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        banner: { ...p.banner, description: e.target.value },
                      }))
                    }
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                  />
                </label>
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                  Nút chính
                  <input
                    value={config.banner.primaryCta}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        banner: { ...p.banner, primaryCta: e.target.value },
                      }))
                    }
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                  />
                </label>
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                  Nút phụ
                  <input
                    value={config.banner.secondaryCta}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        banner: { ...p.banner, secondaryCta: e.target.value },
                      }))
                    }
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                  />
                </label>
              </div>
            )}

            {editingKey === 'bestSellers' && (
              <div className="grid gap-3">
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                  Tiêu đề khối
                  <input
                    value={config.bestSellers.title}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        bestSellers: { ...p.bestSellers, title: e.target.value },
                      }))
                    }
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                  />
                </label>
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                  Mô tả khối
                  <textarea
                    rows={3}
                    value={config.bestSellers.subtitle}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        bestSellers: { ...p.bestSellers, subtitle: e.target.value },
                      }))
                    }
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                  />
                </label>
              </div>
            )}

            {editingKey === 'combos' && (
              <div className="grid sm:grid-cols-2 gap-3">
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary sm:col-span-2">
                  Tiêu đề khối
                  <input
                    value={config.combos.title}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, combos: { ...p.combos, title: e.target.value } }))
                    }
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                  />
                </label>
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                  Mã voucher nổi bật
                  <input
                    value={config.combos.voucherHighlight}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        combos: { ...p.combos, voucherHighlight: e.target.value.toUpperCase() },
                      }))
                    }
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal uppercase"
                  />
                </label>
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary sm:col-span-2">
                  Thông điệp ưu đãi
                  <textarea
                    rows={2}
                    value={config.combos.voucherText}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        combos: { ...p.combos, voucherText: e.target.value },
                      }))
                    }
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                  />
                </label>
              </div>
            )}

            {editingKey === 'specialties' && (
              <div className="grid gap-3">
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                  Tiêu đề khối
                  <input
                    value={config.specialties.title}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        specialties: { ...p.specialties, title: e.target.value },
                      }))
                    }
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                  />
                </label>
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                  Mô tả khối
                  <textarea
                    rows={3}
                    value={config.specialties.subtitle}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        specialties: { ...p.specialties, subtitle: e.target.value },
                      }))
                    }
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                  />
                </label>
              </div>
            )}

            {editingKey === 'testimonials' && (
              <div className="grid gap-3">
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                  Tiêu đề khối
                  <input
                    value={config.testimonials.title}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        testimonials: { ...p.testimonials, title: e.target.value },
                      }))
                    }
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                  />
                </label>
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                  Mô tả khối
                  <textarea
                    rows={3}
                    value={config.testimonials.subtitle}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        testimonials: { ...p.testimonials, subtitle: e.target.value },
                      }))
                    }
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                  />
                </label>
              </div>
            )}

            {editingKey === 'footer' && (
              <div className="grid sm:grid-cols-2 gap-3">
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary sm:col-span-2">
                  Địa chỉ cửa hàng
                  <input
                    value={config.footer.address}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, footer: { ...p.footer, address: e.target.value } }))
                    }
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                  />
                </label>
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                  Số điện thoại
                  <input
                    value={config.footer.phone}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, footer: { ...p.footer, phone: e.target.value } }))
                    }
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                  />
                </label>
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary">
                  Email liên hệ
                  <input
                    value={config.footer.email}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, footer: { ...p.footer, email: e.target.value } }))
                    }
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                  />
                </label>
                <label className="grid gap-1 text-xs font-semibold text-ink-secondary sm:col-span-2">
                  Giờ mở cửa hỗ trợ
                  <input
                    value={config.footer.hours}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, footer: { ...p.footer, hours: e.target.value } }))
                    }
                    className="rounded-xl border border-line px-3 py-2 text-sm font-normal"
                  />
                </label>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-3 border-t border-line">
              <button
                type="button"
                onClick={() => setEditingKey(null)}
                className="px-5 py-2 rounded-xl bg-primary text-white text-sm font-semibold"
              >
                Xong (Nhớ bấm Lưu cấu hình 6 khối)
              </button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
