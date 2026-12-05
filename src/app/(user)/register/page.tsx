/**
 * 👤 THÀNH VIÊN B — ĐĂNG KÝ TÀI KHOẢN
 * Figma Node: 380:2866
 */
import { UserModulePlaceholder } from '@/components/user/module-placeholder';

export default function UserRegisterPage() {
  return (
    <UserModulePlaceholder
      title="Đăng ký tài khoản mới"
      route="/register"
      figmaNode="380:2866"
      figmaUrl="https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=380-2866"
      summary="Form tạo tài khoản khách hàng mới, tự động sinh mã khách hàng KHxxx và đăng nhập sau khi hoàn tất."
      dbTables={['users']}
    />
  );
}
