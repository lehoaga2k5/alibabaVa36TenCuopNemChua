'use client';

/**
 * Trang "Thông tin tài khoản" (mục trong Menu tài khoản, Figma 624:4699).
 * Figma chưa có khung riêng cho trang này nên dùng lại kiểu ô nhập, nút và thẻ của màn Đăng nhập/Đăng ký.
 */

import { useEffect, useRef } from 'react';
import { changePasswordAction, updateProfileAction } from '@/actions/user/auth';
import type { CurrentCustomer } from '@/actions/user/session';
import { AuthField, FormMessage, useAuthForm } from './auth-form-kit';

const CARD = 'rounded-[24px] bg-white p-6 sm:p-8 drop-shadow-[0px_12.9px_17.2px_#4A3D290F]';

export function ProfileInfoForm({ customer }: { customer: CurrentCustomer }) {
  const { state, pending, onSubmit, onInput, errorFor } = useAuthForm(updateProfileAction);

  return (
    <section className={CARD} aria-labelledby="profile-info-title">
      <h2 id="profile-info-title" className="text-2xl leading-8 font-semibold text-primary">
        Thông tin cá nhân
      </h2>
      <p className="mt-1 text-sm leading-5 text-muted">Mã khách hàng: {customer.code}</p>

      <form noValidate onSubmit={onSubmit} onInput={onInput} className="mt-6 flex flex-col gap-4">
        <div className="flex flex-col gap-4 sm:flex-row">
          <AuthField
            label="Họ và tên"
            name="fullName"
            required
            autoComplete="name"
            defaultValue={customer.fullName}
            maxLength={100}
            error={errorFor('fullName')}
          />
          <AuthField
            label="Số điện thoại"
            name="phone"
            type="tel"
            required
            inputMode="tel"
            autoComplete="tel"
            defaultValue={customer.phone}
            maxLength={20}
            error={errorFor('phone')}
            hint="Dùng số này để đăng nhập."
          />
        </div>
        <AuthField
          label="Email"
          name="email"
          type="email"
          defaultValue={customer.email}
          disabled
          hint="Email không tự đổi được. Liên hệ cửa hàng nếu cần thay đổi."
        />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="field-address" className="text-xs leading-4 font-semibold tracking-[0.06px] text-ink">
            Địa chỉ nhận hàng
          </label>
          <textarea
            id="field-address"
            name="address"
            rows={3}
            maxLength={300}
            defaultValue={customer.address}
            placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
            aria-describedby="field-address-hint"
            className="resize-none rounded-lg border border-line bg-white px-3 py-2 text-sm leading-5 tracking-[0.07px] text-ink placeholder:text-[#BFBFBF] outline-none focus:border-primary-focus focus:ring-2 focus:ring-primary-focus/20"
          />
          <p id="field-address-hint" className="text-xs leading-4 text-muted">
            Địa chỉ này được điền sẵn khi bạn thanh toán.
          </p>
        </div>
        <FormMessage state={state} />
        <button
          type="submit"
          disabled={pending}
          className="h-12 self-start rounded-[32px] bg-primary px-8 text-base font-semibold tracking-[0.08px] text-white hover:bg-primary-hover disabled:cursor-wait disabled:opacity-70"
        >
          {pending ? 'Đang lưu...' : 'Lưu thay đổi'}
        </button>
      </form>
    </section>
  );
}

export function ChangePasswordForm() {
  const { state, pending, onSubmit, onInput, errorFor } = useAuthForm(changePasswordAction);
  const formRef = useRef<HTMLFormElement>(null);

  // Đổi mật khẩu xong thì xóa các ô mật khẩu.
  useEffect(() => {
    if (state?.ok) formRef.current?.reset();
  }, [state]);

  return (
    <section className={CARD} aria-labelledby="change-password-title">
      <h2 id="change-password-title" className="text-2xl leading-8 font-semibold text-primary">
        Đổi mật khẩu
      </h2>
      <form ref={formRef} noValidate onSubmit={onSubmit} onInput={onInput} className="mt-6 flex flex-col gap-4">
        <AuthField
          label="Mật khẩu hiện tại"
          name="currentPassword"
          revealable
          required
          autoComplete="current-password"
          maxLength={100}
          error={errorFor('currentPassword')}
        />
        <AuthField
          label="Mật khẩu mới"
          name="newPassword"
          revealable
          required
          autoComplete="new-password"
          maxLength={100}
          hint="Mật khẩu có 8 kí tự và có kí tự đặc biệt"
          error={errorFor('newPassword')}
        />
        <AuthField
          label="Xác nhận mật khẩu mới"
          name="confirmPassword"
          revealable
          required
          autoComplete="new-password"
          maxLength={100}
          error={errorFor('confirmPassword')}
        />
        <FormMessage state={state} />
        <button
          type="submit"
          disabled={pending}
          className="h-12 rounded-[32px] border border-primary px-8 text-base font-semibold tracking-[0.08px] text-primary hover:bg-primary/5 disabled:cursor-wait disabled:opacity-70"
        >
          {pending ? 'Đang đổi...' : 'Đổi mật khẩu'}
        </button>
      </form>
    </section>
  );
}
