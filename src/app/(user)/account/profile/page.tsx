/**
 * 👤 THÀNH VIÊN B — THÔNG TIN TÀI KHOẢN
 * Mở từ Menu tài khoản (Figma 624:4699: "Quản lý thông tin cá nhân, địa chỉ và mật khẩu").
 */

import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentCustomer } from '@/actions/user/session';
import { CONTAINER } from '@/components/user/format';
import { ChangePasswordForm, ProfileInfoForm } from '@/components/user/profile-forms';
import { loginHref } from '@/components/user/safe-next';

export const metadata: Metadata = { title: 'Thông tin tài khoản — Nem Chua 36' };

export default async function UserProfilePage() {
  const customer = await getCurrentCustomer();
  if (!customer) redirect(loginHref('/account/profile'));

  return (
    <div className={`${CONTAINER} pt-6 pb-20`}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] leading-10 font-bold text-primary">Thông tin tài khoản</h1>
          <p className="mt-1 text-base leading-6 text-ink-secondary">
            Quản lý thông tin cá nhân, địa chỉ và mật khẩu
          </p>
        </div>
        <Link
          href="/account/orders"
          className="flex h-12 items-center rounded-[32px] border border-primary px-6 text-base font-semibold text-primary hover:bg-primary/5"
        >
          Đơn hàng của tôi
        </Link>
      </div>
      <div className="mt-8 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
        <ProfileInfoForm customer={customer} />
        <ChangePasswordForm />
      </div>
    </div>
  );
}
