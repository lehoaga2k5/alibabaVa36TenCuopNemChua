'use client';

/**
 * Khối "Thông tin nhận hàng" ở trang Thanh toán:
 * - Thu gọn: Figma 522:4437 (có địa chỉ) và 512:2787 (chưa có địa chỉ).
 * - Mở form "Cập nhật thông tin giao hàng": Figma 522:4420.
 * Thông tin chỉ dùng cho đơn hiện tại (không tự sửa hồ sơ tài khoản).
 */

import { useState, type FormEvent, type ReactNode } from 'react';
import { AuthField } from './auth-form-kit';
import { PHONE_PATTERN, PHONE_RULE, formatPhone, normalizePhone } from './contact-rules';
import { VN_PROVINCES } from './vn-provinces';

export interface Receiver {
  name: string;
  phone: string;
  address: string;
}

interface AddressParts {
  province: string;
  ward: string;
  detail: string;
}

type FormErrors = Partial<Record<'name' | 'phone' | 'province' | 'ward' | 'detail', string>>;

function InfoRow({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <p className="flex min-h-[21.9px] items-start gap-[6.85px] sm:items-center">
      <span className="mt-0.5 grid size-4 shrink-0 place-items-center sm:mt-0">{icon}</span>
      <span className="shrink-0 text-[13.7px] leading-[1.18] text-ink-secondary">{label}</span>
      {children}
    </p>
  );
}

export function CheckoutReceiver({
  receiver,
  editing,
  onEdit,
  onClose,
  onSave,
  serverErrors,
}: {
  receiver: Receiver;
  editing: boolean;
  onEdit: () => void;
  onClose: () => void;
  onSave: (next: Receiver) => void;
  /** Lỗi server trả về khi đặt hàng (nếu có). */
  serverErrors?: Partial<Record<'receiverName' | 'receiverPhone' | 'shippingAddress', string>>;
}) {
  const hasAddress = receiver.address.trim() !== '';
  const [parts, setParts] = useState<AddressParts | null>(null);
  const [draft, setDraft] = useState({ name: '', phone: '', province: '', ward: '', detail: '' });
  const [errors, setErrors] = useState<FormErrors>({});

  function openForm() {
    // Địa chỉ cũ dạng chữ tự do (từ hồ sơ) không tách được tỉnh/phường nên để khách chọn lại.
    setDraft({
      name: receiver.name,
      phone: receiver.phone ? formatPhone(receiver.phone) : '',
      province: parts?.province ?? '',
      ward: parts?.ward ?? '',
      detail: parts?.detail ?? '',
    });
    setErrors({});
    onEdit();
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = draft.name.replace(/\s+/g, ' ').trim();
    const phone = normalizePhone(draft.phone);
    const ward = draft.ward.replace(/\s+/g, ' ').trim();
    const detail = draft.detail.replace(/\s+/g, ' ').trim();
    const next: FormErrors = {};
    if (name.length < 2) next.name = 'Vui lòng nhập họ và tên người nhận.';
    if (!PHONE_PATTERN.test(phone)) next.phone = PHONE_RULE;
    if (!draft.province) next.province = 'Vui lòng chọn tỉnh/thành phố.';
    if (ward.length < 2) next.ward = 'Vui lòng nhập phường/xã.';
    if (detail.length < 3) next.detail = 'Vui lòng nhập số nhà, tên đường...';
    setErrors(next);
    if (Object.keys(next).length) return;
    setParts({ province: draft.province, ward, detail });
    onSave({ name, phone, address: `${detail}, ${ward}, ${draft.province}` });
  }

  const update = (key: keyof typeof draft) => (event: { target: { value: string } }) => {
    const value = event.target.value;
    setDraft((d) => ({ ...d, [key]: value }));
    setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e));
  };

  const serverMessage = serverErrors
    ? [serverErrors.receiverName, serverErrors.receiverPhone, serverErrors.shippingAddress].filter(Boolean).join(' ')
    : '';

  const summary = (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-1 flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
        <div className="flex shrink-0 items-center gap-4">
          <img src="/images/user/icon-receiver-user.svg" alt="" className="size-12" />
          <h2 className="text-[17.8px] leading-[1.18] font-bold text-primary">
            Thông tin
            <br className="hidden sm:block" /> nhận hàng
          </h2>
        </div>
        <span aria-hidden className="hidden h-[65.75px] w-[1.37px] shrink-0 bg-[#C3C8B8] sm:block" />
        <div className="flex min-w-0 flex-1 flex-col justify-center gap-[4.11px] sm:min-h-[79.45px]">
          <InfoRow icon={<img src="/images/user/icon-user-16.svg" alt="" className="size-4" />} label="Người nhận:">
            <span className="min-w-0 text-[14.5px] leading-[1.18] font-bold text-ink">
              {receiver.name || <span className="font-normal italic text-ink-secondary">Chưa có</span>}
            </span>
          </InfoRow>
          <InfoRow icon={<img src="/images/user/icon-phone-16.svg" alt="" className="size-4" />} label="SĐT:">
            <span className="text-[14.5px] leading-[1.18] text-ink">
              {receiver.phone ? formatPhone(receiver.phone) : <span className="italic text-ink-secondary">Chưa có</span>}
            </span>
          </InfoRow>
          <InfoRow icon={<img src="/images/user/icon-pin-16.svg" alt="" className="h-[14.8px] w-[12.2px]" />} label={hasAddress ? 'Giao đến:' : ''}>
            {hasAddress ? (
              <span className="min-w-0 text-[14.5px] leading-[1.18] text-ink">{receiver.address}</span>
            ) : (
              <span className="text-[13.7px] leading-[1.18] italic font-light text-ink-secondary">Chưa có địa chỉ giao hàng</span>
            )}
          </InfoRow>
        </div>
      </div>
      {editing ? (
        <button
          type="button"
          onClick={onClose}
          aria-expanded
          className="flex h-[41px] shrink-0 items-center gap-[6.85px] self-start rounded px-1 text-[14.4px] leading-[1.18] text-primary underline sm:w-[101.4px] sm:justify-center sm:self-center"
        >
          <img src="/images/user/icon-expand-green.svg" alt="" className="size-6 rotate-180" />
          Thu gọn
        </button>
      ) : hasAddress ? (
        <button
          type="button"
          onClick={openForm}
          aria-expanded={false}
          className="flex h-[41px] shrink-0 items-center gap-[6.85px] self-start rounded px-1 text-[14.4px] leading-[1.18] text-primary underline sm:w-[101.4px] sm:justify-center sm:self-center"
        >
          <img src="/images/user/icon-pen-16.svg" alt="" className="size-4" />
          Thay đổi
        </button>
      ) : (
        <button
          type="button"
          onClick={openForm}
          aria-expanded={false}
          className="flex h-[41px] shrink-0 items-center gap-[6.85px] self-start rounded px-1 text-base font-medium text-primary sm:self-center"
        >
          <span className="grid size-6 place-items-center">
            <img src="/images/user/icon-location-plus.svg" alt="" className="h-5 w-[17px]" />
          </span>
          Thêm địa chỉ
        </button>
      )}
    </div>
  );

  if (!editing) {
    return (
      <section
        aria-label="Thông tin nhận hàng"
        className={`flex flex-col gap-3 rounded-[13.7px] bg-[#F9F9ED] px-[21.9px] drop-shadow-[0px_2px_3.5px_#8A633617] ${
          hasAddress ? 'py-[11px]' : 'py-6'
        }`}
      >
        {summary}
        {!hasAddress && (
          <p className="flex items-center gap-[11px] rounded-xl bg-[#FDEEC5] px-6 py-3 text-base leading-6 text-[#6D2106]">
            <img src="/images/user/icon-info-warning.svg" alt="" className="size-6 shrink-0" />
            Vui lòng thêm địa chỉ để tiếp tục giao hàng
          </p>
        )}
        {serverMessage && <p className="text-sm text-[#D44300]">{serverMessage}</p>}
      </section>
    );
  }

  return (
    <section aria-label="Thông tin nhận hàng" className="flex flex-col gap-3 rounded-2xl bg-[#F9F9ED] px-px pb-6">
      <div className="px-[21.9px] py-[11px]">{summary}</div>
      <div className="px-4 sm:pl-6 sm:pr-[20.4px]">
        <form
          noValidate
          onSubmit={save}
          className="flex flex-col items-end gap-9 rounded-2xl border border-line p-4 sm:p-6"
        >
          <div className="flex w-full flex-col gap-6">
            <div className="flex items-center gap-[11px]">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#E6F3CA]">
                <img src="/images/user/icon-location-20.svg" alt="" className="h-[26.5px] w-[21.5px]" />
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="text-xl leading-7 font-semibold text-ink">Cập nhật thông tin giao hàng</h3>
                <p className="text-base leading-6 text-muted">Địa chỉ này sẽ dùng để giao hàng cho đơn hiện tại</p>
              </div>
            </div>
            {hasAddress && !parts && (
              <p className="rounded-lg bg-white/70 px-3 py-2 text-sm leading-5 text-ink-secondary">
                Địa chỉ đang dùng: {receiver.address}
              </p>
            )}
            {serverMessage && <p className="text-sm text-[#D44300]">{serverMessage}</p>}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <AuthField
                label="Họ và tên"
                name="receiverName"
                required
                autoComplete="name"
                value={draft.name}
                onChange={update('name')}
                maxLength={100}
                error={errors.name}
              />
              <AuthField
                label="Số điện thoại"
                name="receiverPhone"
                type="tel"
                required
                inputMode="tel"
                autoComplete="tel"
                value={draft.phone}
                onChange={update('phone')}
                maxLength={20}
                error={errors.phone}
              />
              <div className="flex min-w-0 flex-col gap-1.5">
                <label htmlFor="field-province" className="text-xs leading-4 font-semibold tracking-[0.06px] text-ink">
                  Tỉnh/Thành phố <span className="text-[#FF0505]">*</span>
                </label>
                <div
                  className={`relative flex h-10 items-center rounded-lg border bg-white focus-within:border-primary-focus focus-within:ring-2 focus-within:ring-primary-focus/20 ${
                    errors.province ? 'border-[#D44300]' : 'border-line'
                  }`}
                >
                  <select
                    id="field-province"
                    value={draft.province}
                    onChange={update('province')}
                    aria-invalid={errors.province ? true : undefined}
                    aria-describedby={errors.province ? 'field-province-message' : undefined}
                    className={`h-full w-full appearance-none bg-transparent pl-3 pr-10 text-sm tracking-[0.07px] outline-none ${
                      draft.province ? 'text-ink' : 'text-[#BFBFBF]'
                    }`}
                  >
                    <option value="">Chọn tỉnh/thành phố</option>
                    {VN_PROVINCES.map((province) => (
                      <option key={province} value={province} className="text-ink">
                        {province}
                      </option>
                    ))}
                  </select>
                  <img src="/images/user/icon-caret-down.svg" alt="" className="pointer-events-none absolute right-3 size-5" />
                </div>
                {errors.province && (
                  <p id="field-province-message" className="text-xs leading-4 tracking-[0.06px] text-[#D44300]">
                    {errors.province}
                  </p>
                )}
              </div>
              <AuthField
                label="Phường/Xã"
                name="ward"
                required
                autoComplete="address-level3"
                placeholder="Nhập phường/xã"
                value={draft.ward}
                onChange={update('ward')}
                maxLength={80}
                error={errors.ward}
              />
            </div>
            <AuthField
              label="Địa chỉ chi tiết"
              name="addressDetail"
              required
              autoComplete="street-address"
              placeholder="Số nhà, tên đường, thôn/xóm, tòa nhà..."
              value={draft.detail}
              onChange={update('detail')}
              maxLength={150}
              error={errors.detail}
            />
          </div>
          <div className="flex gap-4">
            <button
              type="button"
              onClick={onClose}
              className="h-10 w-[120px] rounded-xl border border-primary text-base font-semibold tracking-[0.08px] text-primary hover:bg-primary/5 sm:w-[154px]"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="h-10 rounded-xl bg-primary px-6 text-base font-semibold tracking-[0.08px] whitespace-nowrap text-white hover:bg-primary-hover sm:w-[154px] sm:px-0"
            >
              Lưu địa chỉ
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
