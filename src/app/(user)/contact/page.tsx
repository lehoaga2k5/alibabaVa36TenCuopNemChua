/**
 * 👤 THÀNH VIÊN B — TRANG LIÊN HỆ
 * Figma Node: 522:3533
 */
import { UserModulePlaceholder } from '@/components/user/module-placeholder';

export default function UserContactPage() {
  return (
    <UserModulePlaceholder
      title="Liên hệ & Giới thiệu cửa hàng"
      route="/contact"
      figmaNode="522:3533"
      figmaUrl="https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=522-3533"
      summary="Thông tin địa chỉ cửa hàng, hotline, khung giờ phục vụ và câu chuyện thương hiệu Nem Chua 36."
      dbTables={['site_configs']}
    />
  );
}
