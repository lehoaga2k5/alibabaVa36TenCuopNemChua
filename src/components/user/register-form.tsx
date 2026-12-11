'use client';

/**
 * Form "Đăng ký tài khoản" — Figma 380:2900.
 * Thêm ô Email (không có trong Figma) vì bảng users của hệ thống bắt buộc email và email không được trùng.
 */

import Link from 'next/link';
import { useState, type FocusEvent, type FormEvent } from 'react';
import { registerAction } from '@/actions/user/auth';
import { AuthField, FormMessage, useAuthForm } from './auth-form-kit';
import { loginHref } from './safe-next';

const PASSWORD_RULE = 'Mật khẩu có 8 kí tự và có kí tự đặc biệt';

function checkPassword(value: string): string | undefined {
  if (!value) return undefined;
  return value.length >= 8 && /[^A-Za-z0-9]/.test(value) ? undefined : PASSWORD_RULE;
}

export function RegisterForm({ nextPath }: { nextPath: string }) {
  const { state, pending, onSubmit, onInput, errorFor } = useAuthForm(registerAction);
  const [accepted, setAccepted] = useState(false);
  const [localErrors, setLocalErrors] = useState<{ password?: string; confirmPassword?: string }>({});
  const [socialNote, setSocialNote] = useState('');

  // Kiểm tra ngay khi rời ô mật khẩu, giống trạng thái báo lỗi trong Figma.
  function onPasswordBlur(event: FocusEvent<HTMLInputElement>) {
    const form = event.currentTarget.form;
    if (!form) return;
    const data = new FormData(form);
    const password = String(data.get('password') ?? '');
    const confirm = String(data.get('confirmPassword') ?? '');
    setLocalErrors({
      password: checkPassword(password),
      confirmPassword: confirm && confirm !== password ? 'Mật khẩu xác nhận không khớp.' : undefined,
    });
  }

  // Đang gõ lại ô nào thì tạm ẩn lỗi của ô đó.
  function onFormInput(event: FormEvent<HTMLFormElement>) {
    onInput(event);
    const target = event.target;
    if (target instanceof HTMLInputElement && (target.name === 'password' || target.name === 'confirmPassword')) {
      const name = target.name;
      setLocalErrors((previous) => (previous[name] ? { ...previous, [name]: undefined } : previous));
    }
  }

  return (
    <div className="flex w-full flex-col items-center gap-9 rounded-[36px] bg-[#FFFEFD] px-6 pt-6 pb-10 sm:px-[46px] xl:w-[678px] xl:shrink-0">
      <div className="flex w-full flex-col items-center gap-1 text-center">
        <h1 className="text-[32px] sm:text-4xl leading-[44px] font-bold text-[#173F20]">Đăng ký tài khoản</h1>
        <p className="text-base leading-6 text-[#515968]">
          Tạo tài khoản để theo dõi đơn hàng và nhận nhiều ưu đãi hấp dẫn
        </p>
      </div>

      <form noValidate onSubmit={onSubmit} onInput={onFormInput} className="flex w-full flex-col gap-9">
        <input type="hidden" name="next" value={nextPath} />
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-[15px]">
            <div className="flex flex-col gap-4 sm:flex-row">
              <div className="sm:w-[285px] sm:shrink-0">
                <AuthField
                  label="Họ và tên"
                  name="fullName"
                  required
                  autoComplete="name"
                  placeholder="Nhập họ và tên"
                  maxLength={100}
                  error={errorFor('fullName')}
                />
              </div>
              <AuthField
                label="Số điện thoại"
                name="phone"
                type="tel"
                required
                inputMode="tel"
                autoComplete="tel"
                placeholder="Nhập số điện thoại"
                maxLength={20}
                error={errorFor('phone')}
              />
            </div>
            <AuthField
              label="Email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="Nhập email"
              maxLength={120}
              error={errorFor('email')}
            />
            <div className="flex flex-col gap-4">
              <AuthField
                label="Mật khẩu"
                name="password"
                revealable
                required
                autoComplete="new-password"
                placeholder="Nhập mật khẩu"
                maxLength={100}
                onBlur={onPasswordBlur}
                error={errorFor('password') ?? localErrors.password}
              />
              <AuthField
                label="Xác nhận mật khẩu"
                name="confirmPassword"
                revealable
                required
                autoComplete="new-password"
                placeholder="Nhập lại mật khẩu"
                maxLength={100}
                onBlur={onPasswordBlur}
                error={errorFor('confirmPassword') ?? localErrors.confirmPassword}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="flex cursor-pointer items-start gap-[9px] sm:items-center">
              <input
                type="checkbox"
                name="acceptTerms"
                checked={accepted}
                onChange={(event) => setAccepted(event.target.checked)}
                className="peer sr-only"
              />
              <span
                aria-hidden
                className={`grid size-[22px] shrink-0 place-items-center rounded-[3px] border-[1.5px] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary ${
                  accepted ? 'border-[#166421] bg-[#166421]' : 'border-[#BFBFBF] bg-white'
                }`}
              >
                {accepted && <img src="/images/user/icon-check-white.svg" alt="" className="size-[17px]" />}
              </span>
              <span className="text-sm leading-5 text-muted">
                Tôi đồng ý với Điều khoản sử dụng và Chính sách bảo mật của Nem Chua 36.
              </span>
            </label>
            {errorFor('acceptTerms') && !accepted && (
              <p className="text-xs leading-4 tracking-[0.06px] text-[#D44300]">{errorFor('acceptTerms')}</p>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <FormMessage state={state} />
          <button
            type="submit"
            disabled={pending}
            className="h-12 rounded-[32px] bg-primary px-3 text-base font-semibold tracking-[0.08px] text-white hover:bg-primary-hover disabled:cursor-wait disabled:opacity-70"
          >
            {pending ? 'Đang tạo tài khoản...' : 'Đăng ký'}
          </button>
        </div>
      </form>

      <div className="flex w-full flex-col gap-3">
        <div className="flex items-center gap-[27px] pt-[22px]">
          <span aria-hidden className="h-px flex-1 bg-[#DADCE0]" />
          <p className="text-base leading-[22px] text-[#394451]">Hoặc đăng ký bằng</p>
          <span aria-hidden className="h-px flex-1 bg-[#DADCE0]" />
        </div>
        <div className="flex flex-col gap-4 sm:flex-row sm:gap-6">
          <button
            type="button"
            onClick={() => setSocialNote('Đăng ký bằng Google chưa được hỗ trợ. Bạn vui lòng đăng ký bằng số điện thoại ở trên.')}
            className="flex h-12 flex-1 items-center justify-center gap-4 rounded-3xl border border-[#BFBFBF] text-xl font-medium text-[#0F161B] hover:bg-surface/60"
          >
            <img src="/images/user/icon-google.svg" alt="" className="h-[25px] w-6" />
            Google
          </button>
          <button
            type="button"
            onClick={() => setSocialNote('Đăng ký bằng Facebook chưa được hỗ trợ. Bạn vui lòng đăng ký bằng số điện thoại ở trên.')}
            className="flex h-12 flex-1 items-center justify-center gap-4 rounded-[26px] border-[1.4px] border-[#D7DADD] bg-[#FFFEFD] text-xl font-medium text-[#0F161B] hover:bg-surface/60"
          >
            <img src="/images/user/icon-facebook-24.svg" alt="" className="size-6" />
            Facebook
          </button>
        </div>
        {socialNote && (
          <p role="status" className="rounded-lg bg-[#F6F8E6] px-3 py-2 text-sm leading-5 text-ink-secondary">
            {socialNote}
          </p>
        )}
      </div>

      <p className="flex flex-wrap items-center justify-center gap-[7px] text-lg text-[#26323C]">
        Bạn đã có tài khoản?
        <Link href={loginHref(nextPath)} className="group flex items-center gap-[7px] pb-0.5 font-bold text-[#205F25]">
          <span className="group-hover:underline">Đăng nhập ngay</span>
          <img src="/images/user/icon-arrow-login.svg" alt="" className="size-[23px]" />
        </Link>
      </p>
    </div>
  );
}
