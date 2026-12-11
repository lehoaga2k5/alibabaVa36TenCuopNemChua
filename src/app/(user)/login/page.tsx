/**
 * 👤 THÀNH VIÊN B — ĐĂNG NHẬP KHÁCH HÀNG
 * Figma Node: 517:3134
 * Link: https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=517-3134
 */

import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getCurrentCustomer } from '@/actions/user/session';
import { getStoreSettings } from '@/actions/user/site-content';
import { AuthShowcase } from '@/components/user/auth-showcase';
import { LoginForm } from '@/components/user/login-form';
import { safeNextPath } from '@/components/user/safe-next';

export const metadata: Metadata = { title: 'Đăng nhập — Nem Chua 36' };

type SearchParams = Promise<{ next?: string | string[] }>;

export default async function UserLoginPage({ searchParams }: { searchParams: SearchParams }) {
  const { next } = await searchParams;
  const nextPath = safeNextPath(Array.isArray(next) ? next[0] : next);

  // Đã đăng nhập thì không cần ở lại trang này.
  if (await getCurrentCustomer()) redirect(nextPath);
  const settings = await getStoreSettings();

  return (
    <div className="px-4 md:px-8 pt-[18px] pb-20 xl:pb-[114px]">
      <div className="mx-auto flex max-w-[1252px] items-center justify-center xl:min-h-[796px] xl:justify-between">
        <AuthShowcase />
        <LoginForm nextPath={nextPath} hotline={settings.phone} />
      </div>
    </div>
  );
}
