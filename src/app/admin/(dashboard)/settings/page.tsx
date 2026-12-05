/**
 * 🛠️ THÀNH VIÊN A — CÀI ĐẶT HỆ THỐNG & THANH TOÁN GIAO HÀNG
 * Figma Nodes: 840:11746 (Cài đặt chung), 841:11837 (Thanh toán & Giao hàng)
 */
import { AdminModulePlaceholder } from '@/components/admin/module-placeholder';

export default function AdminSettingsPage() {
  return (
    <AdminModulePlaceholder
      title="Cài đặt hệ thống"
      route="/admin/settings"
      figmaNodes={[
        {
          label: 'Cấu hình chung (840:11746)',
          url: 'https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=840-11746',
        },
        {
          label: 'Thanh toán & Giao hàng (841:11837)',
          url: 'https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=841-11837',
        },
      ]}
      summary="Quản lý thông tin nhận diện cửa hàng, logo, cấu hình bật/tắt thông báo hệ thống, phí vận chuyển mặc định, mốc Freeship và phương thức COD."
      dbTables={['site_configs']}
    />
  );
}
