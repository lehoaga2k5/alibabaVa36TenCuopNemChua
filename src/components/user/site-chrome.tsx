'use client';

/**
 * Figma Đăng nhập (517:3134) và Đăng ký (380:2866) ẩn thanh điều hướng, footer và nút chat:
 * hai trang này chỉ có khung đăng nhập/đăng ký ở giữa màn hình.
 */

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

const AUTH_PAGES = ['/login', '/register'];

export function isAuthPage(pathname: string): boolean {
  return AUTH_PAGES.includes(pathname);
}

/** Không hiện phần bên trong khi đang ở trang Đăng nhập / Đăng ký. */
export function HideOnAuthPages({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return isAuthPage(pathname) ? null : children;
}
