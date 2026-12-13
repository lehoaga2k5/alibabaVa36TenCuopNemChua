/**
 * 👤 THÀNH VIÊN B — ĐĂNG NHẬP
 * Figma Node: 517:3134
 * Link: https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=517-3134
 */

import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getCurrentAccount } from '@/actions/user/session';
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
  const account = await getCurrentAccount();
  if (account) redirect(account.role === 'admin' ? '/admin' : nextPath);
  const settings = await getStoreSettings();

  return (
    // Figma 517:3134: không có thanh điều hướng, khung cách mép trên 114px, mép dưới 115px.
    <div className="px-4 md:px-8 py-10 xl:pt-[114px] xl:pb-[115px]">
      <div className="mx-auto flex max-w-[1252px] items-center justify-center xl:min-h-[796px] xl:justify-between">
        <AuthShowcase />
        <LoginForm nextPath={nextPath} hotline={settings.phone} />
      </div>
    </div>
  );
}
