/**
 * Header Storefront — Figma "Frame 14052" (623:4571: biến thể Khách & Đã đăng nhập)
 * Menu tài khoản — Figma Node 624:4699
 */

import { getCurrentAccount } from '@/actions/user/session';
import { HeaderBar } from './header-bar';

export async function UserHeader() {
  const account = await getCurrentAccount();
  return (
    <HeaderBar
      account={account ? { fullName: account.fullName, email: account.email, role: account.role } : null}
    />
  );
}
