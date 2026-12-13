'use client';

/**
 * Tra cứu đơn hàng cho khách vãng lai: nhập mã đơn + số điện thoại nhận hàng.
 * Figma không có màn hình riêng cho phần này nên dùng lại kiểu ô nhập của trang Đăng nhập.
 */

import Link from 'next/link';
import { startTransition, useActionState, type FormEvent } from 'react';
import { lookupOrderAction } from '@/actions/user/orders';
import { AuthField } from './auth-form-kit';
import { loginHref } from './safe-next';

export function GuestOrderLookup({ initialCode = '', nextPath }: { initialCode?: string; nextPath: string }) {
  const [state, dispatch, pending] = useActionState(lookupOrderAction, null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const data = new FormData(event.currentTarget);
    startTransition(() => dispatch(data));
  }

  return (
    <section className="mx-auto w-full max-w-[560px] rounded-[20px] border border-[#E1D7C5] bg-[#FCF7EF] p-6 shadow-[0px_2px_4px_0px_#45361730] sm:p-8">
      <h2 className="text-2xl leading-8 font-bold text-[#104523]">Tra cứu đơn hàng</h2>
      <p className="mt-1 text-base leading-6 text-[#172025]">
        Nhập mã đơn hàng và số điện thoại nhận hàng bạn đã dùng khi đặt.
      </p>
      <form noValidate onSubmit={onSubmit} className="mt-5 flex flex-col gap-4">
        <AuthField
          label="Mã đơn hàng"
          name="code"
          required
          defaultValue={initialCode}
          placeholder="Ví dụ: NC000139"
          autoComplete="off"
          maxLength={30}
          error={state?.fieldErrors?.code}
        />
        <AuthField
          label="Số điện thoại nhận hàng"
          name="phone"
          type="tel"
          inputMode="tel"
          required
          autoComplete="tel"
          maxLength={20}
          error={state?.fieldErrors?.phone}
        />
        {state?.message && (
          <p role="alert" className="rounded-lg bg-[#FDE3DC] px-3 py-2 text-sm leading-5 text-[#D44300]">
            {state.message}
          </p>
        )}
        <button
          type="submit"
          disabled={pending}
          className="h-12 rounded-full bg-gradient-to-b from-[#087C29] to-[#09551D] text-lg font-bold text-white disabled:opacity-60"
        >
          {pending ? 'Đang tra cứu...' : 'Tra cứu'}
        </button>
      </form>
      <p className="mt-5 text-center text-[15px] text-[#172025]">
        Bạn có tài khoản?{' '}
        <Link href={loginHref(nextPath)} className="font-semibold text-primary underline">
          Đăng nhập để xem tất cả đơn hàng
        </Link>
      </p>
    </section>
  );
}
