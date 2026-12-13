'use client';

/** Nút "Chat với chúng tôi" nổi bên phải màn hình — Figma Button 265:36379. */

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { isAuthPage } from './site-chrome';

export function ChatFloatButton() {
  const pathname = usePathname();
  // Trang Chat đã là khung chat; Đăng nhập/Đăng ký trong Figma không có nút này.
  if (pathname.startsWith('/chat') || isAuthPage(pathname)) return null;

  return (
    <Link
      href="/chat"
      className="fixed right-[19px] bottom-6 z-20 flex h-12 items-center gap-2 rounded-[37px] bg-primary px-4 text-white shadow-[0_6px_16px_rgba(26,82,33,0.25)] hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <img src="/images/user/icon-chat-dots.svg" alt="" className="size-6" />
      <span className="text-base leading-6 font-semibold tracking-[0.08px]">Chat với chúng tôi</span>
    </Link>
  );
}
