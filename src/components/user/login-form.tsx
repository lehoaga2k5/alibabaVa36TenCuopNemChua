'use client';

/** Form "Đăng nhập" — Figma 521:3352. */

import Link from 'next/link';
import { useState } from 'react';
import { loginAction } from '@/actions/user/auth';
import { AuthField, FormMessage, useAuthForm } from './auth-form-kit';

export function LoginForm({ nextPath, hotline }: { nextPath: string; hotline: string }) {
  const { state, pending, onSubmit, onInput, errorFor } = useAuthForm(loginAction);
  const [showForgot, setShowForgot] = useState(false);
  const registerHref = nextPath === '/' ? '/register' : `/register?next=${encodeURIComponent(nextPath)}`;

  return (
    <div className="w-full max-w-[642px] rounded-[36.6px] bg-white px-6 pt-10 pb-12 sm:px-12 sm:pt-12 sm:pb-14 drop-shadow-[0px_12.9px_17.2px_#4A3D290F]">
      <form noValidate onSubmit={onSubmit} onInput={onInput} className="flex flex-col gap-8">
        <input type="hidden" name="next" value={nextPath} />
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-9">
            <div>
              <h1 className="text-[32px] sm:text-4xl leading-[44px] font-bold text-[#193B20]">Đăng nhập</h1>
              <p className="text-base leading-6 text-[#555B55]">
                Khách hàng dùng số điện thoại hoặc email. Quản trị viên dùng email.
              </p>
            </div>
            <div className="flex flex-col gap-4">
              <AuthField
                label="Số điện thoại hoặc email"
                name="account"
                required
                autoCapitalize="none"
                spellCheck={false}
                autoComplete="username"
                placeholder="Nhập số điện thoại hoặc email"
                maxLength={120}
                error={errorFor('account')}
              />
              <AuthField
                label="Mật khẩu"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="Nhập mật khẩu"
                maxLength={100}
                error={errorFor('password')}
              />
              <div className="flex flex-col items-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowForgot((v) => !v)}
                  aria-expanded={showForgot}
                  className="text-sm leading-5 font-semibold text-primary hover:underline"
                >
                  Quên mật khẩu?
                </button>
                {showForgot && (
                  <p role="status" className="w-full rounded-lg bg-[#F6F8E6] px-3 py-2 text-sm leading-5 text-ink-secondary">
                    Website chưa hỗ trợ tự đặt lại mật khẩu. Vui lòng gọi{' '}
                    <a href={`tel:${hotline.replace(/\s/g, '')}`} className="font-semibold text-primary">
                      {hotline}
                    </a>{' '}
                    hoặc{' '}
                    <Link href="/chat" className="font-semibold text-primary underline">
                      chat với cửa hàng
                    </Link>{' '}
                    để được cấp lại mật khẩu.
                  </p>
                )}
              </div>
            </div>
          </div>
          <FormMessage state={state} />
          <button
            type="submit"
            disabled={pending}
            className="h-12 rounded-[32px] bg-primary px-3 text-base font-semibold tracking-[0.08px] text-white hover:bg-primary-hover disabled:cursor-wait disabled:opacity-70"
          >
            {pending ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </button>
        </div>

        <div className="flex flex-col gap-6">
          <div className="flex min-h-[32.3px] items-center justify-between gap-3">
            <span aria-hidden className="h-[2.156px] flex-1 max-w-[155.2px] bg-[#E6E2DC]" />
            <p className="text-center text-base leading-6 text-[#555B55]">Bạn chưa có tài khoản?</p>
            <span aria-hidden className="h-[2.156px] flex-1 max-w-[155.2px] bg-[#E6E2DC]" />
          </div>
          <Link
            href={registerHref}
            className="flex h-12 items-center justify-center rounded-[32px] border border-primary px-3 text-base font-semibold tracking-[0.08px] text-primary hover:bg-primary/5"
          >
            Đăng ký
          </Link>
        </div>
      </form>
    </div>
  );
}
