/**
 * 🛠️ THÀNH VIÊN A — QUẢN TRỊ NỘI DUNG WEBSITE (CMS 6 KHỐI TRANG CHỦ)
 * Figma Nodes: 841:12146 (Tổng quan 6 khối), 841:12227 -> 841:12807 (Chi tiết từng khối)
 */
import { AdminModulePlaceholder } from '@/components/admin/module-placeholder';

export default function AdminWebsiteCmsPage() {
  return (
    <AdminModulePlaceholder
      title="Quản trị Nội dung Website (CMS)"
      route="/admin/website"
      figmaNodes={[
        {
          label: 'Tổng quan 6 khối (841:12146)',
          url: 'https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=841-12146',
        },
        {
          label: 'Cấu hình Banner (841:12227)',
          url: 'https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=841-12227',
        },
      ]}
      summary="Bật/tắt hiển thị và chỉnh sửa tiêu đề, mô tả, sản phẩm nổi bật của 6 khối trên Trang chủ (Banner, SP bán chạy, Combo, Tinh hoa đặc sản, Đánh giá KH, Chân trang)."
      dbTables={['site_configs', 'products', 'combos', 'reviews']}
    />
  );
}
