'use client';

import { useState, type FormEvent } from 'react';

/**
 * Ô "Đăng ký nhận ưu đãi" ở Footer.
 * Database hiện chưa có bảng lưu email đăng ký nhận tin, nên form chỉ kiểm tra định dạng
 * và thông báo rõ cho khách thay vì giả vờ đã lưu.
 */
export function NewsletterForm() {
  const [message, setMessage] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get('email') ?? '').trim();
    setMessage(
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ? 'Cửa hàng chưa mở đăng ký nhận tin qua email. Bạn có thể chat với cửa hàng để nhận ưu đãi mới nhất.'
        : 'Email chưa đúng định dạng.'
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-[17px]" noValidate>
      <div className="relative h-[45px] w-full max-w-[373px]">
        <img
          src="/images/user/icon-email-outline.svg"
          alt=""
          className="absolute left-[34px] top-[14px] w-[14px] h-[10px] pointer-events-none"
        />
        <label htmlFor="newsletter-email" className="sr-only">
          Email nhận ưu đãi
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          placeholder="Nhập email của bạn"
          className="h-full w-full rounded-[23px] border border-[#64765E] bg-[#FFFAF1] pl-[63px] pr-[80px] text-[17px] text-ink placeholder:text-[#77766E] outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
        <button
          type="submit"
          aria-label="Đăng ký nhận ưu đãi"
          className="absolute right-0 top-0 h-[45px] w-[70px] rounded-[23px] bg-primary grid place-items-center hover:bg-primary-hover"
        >
          <img src="/images/user/icon-send-arrow.svg" alt="" className="w-6 h-[18px]" />
        </button>
      </div>
      {message && (
        <p className="mt-2 text-sm text-ink-secondary" role="status">
          {message}
        </p>
      )}
    </form>
  );
}
