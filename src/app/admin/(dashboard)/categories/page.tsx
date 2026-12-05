/**
 * 🛠️ THÀNH VIÊN A — QUẢN LÝ DANH MỤC SẢN PHẨM
 * Figma Nodes: 681:5683 (Danh sách), 607:4438 (Thêm), 688:6073 (Chi tiết)
 */
import { AdminModulePlaceholder } from '@/components/admin/module-placeholder';

export default function AdminCategoriesPage() {
  return (
    <AdminModulePlaceholder
      title="Quản lý Danh mục"
      route="/admin/categories"
      figmaNodes={[
        {
          label: 'Danh sách DM (681:5683)',
          url: 'https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=681-5683',
        },
        {
          label: 'Chi tiết DM (688:6073)',
          url: 'https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=688-6073',
        },
      ]}
      summary="CRUD danh mục sản phẩm (DM001 Ăn liền, DM002 Chế biến, DM003 Đặc sản quà biếu...) và xem các sản phẩm thuộc danh mục."
      dbTables={['categories', 'products']}
    />
  );
}
