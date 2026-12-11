/**
 * 👤 THÀNH VIÊN B — ĐĂNG KÝ TÀI KHOẢN
 * Figma Node: 380:2866
 * Link: https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=380-2866
 */

import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getCurrentCustomer } from '@/actions/user/session';
import { AuthShowcase } from '@/components/user/auth-showcase';
import { RegisterForm } from '@/components/user/register-form';
import { safeNextPath } from '@/components/user/safe-next';

export const metadata: Metadata = { title: 'Đăng ký tài khoản — Nem Chua 36' };

type SearchParams = Promise<{ next?: string | string[] }>;

export default async function UserRegisterPage({ searchParams }: { searchParams: SearchParams }) {
  const { next } = await searchParams;
  const nextPath = safeNextPath(Array.isArray(next) ? next[0] : next);
  if (await getCurrentCustomer()) redirect(nextPath);

  return (
    <div className="px-4 md:px-8 pt-[18px] pb-20 xl:pb-[114px]">
      <div className="mx-auto flex max-w-[678px] overflow-hidden rounded-[36px] bg-[#FDF9F3] shadow-[0px_6px_22px_0px_#59361A14] xl:min-h-[796px] xl:max-w-[1252px] xl:items-stretch">
        <AuthShowcase />
        <RegisterForm nextPath={nextPath} />
      </div>
    </div>
  );
}
