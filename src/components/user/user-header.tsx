/**
 * Header Storefront — Figma "Frame 14052" (623:4571: biến thể Khách & Đã đăng nhập)
 * Menu tài khoản — Figma Node 624:4699
 */

import { getCurrentCustomer } from '@/actions/user/session';
import { HeaderBar } from './header-bar';

export async function UserHeader() {
  const customer = await getCurrentCustomer();
  return (
    <HeaderBar
      customer={customer ? { fullName: customer.fullName, email: customer.email } : null}
    />
  );
}
