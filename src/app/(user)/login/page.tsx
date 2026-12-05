/**
 * 👤 THÀNH VIÊN B — ĐĂNG NHẬP KHÁCH HÀNG
 * Figma Node: 517:3134
 */
import { UserModulePlaceholder } from '@/components/user/module-placeholder';

export default function UserLoginPage() {
  return (
    <UserModulePlaceholder
      title="Đăng nhập Khách hàng"
      route="/login"
      figmaNode="517:3134"
      figmaUrl="https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=517-3134"
      summary="Đăng nhập bằng Email/SĐT & mật khẩu (tài khoản mẫu: minhanh@gmail.com / 123456), sử dụng hàm createSession trong src/lib/auth.ts."
      dbTables={['users']}
    />
  );
}
