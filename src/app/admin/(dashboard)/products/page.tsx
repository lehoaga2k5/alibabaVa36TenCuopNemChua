/**
 * 🛠️ THÀNH VIÊN A — QUẢN LÝ SẢN PHẨM ADMIN
 * Figma Nodes: 417:2926 (Danh sách), 564:5186 (Thêm), 564:5385 (Sửa), 571:3869 (Chi tiết)
 */
import { AdminModulePlaceholder } from '@/components/admin/module-placeholder';

export default function AdminProductsPage() {
  return (
    <AdminModulePlaceholder
      title="Quản lý Sản phẩm"
      route="/admin/products"
      figmaNodes={[
        {
          label: 'Danh sách SP (417:2926)',
          url: 'https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=417-2926',
        },
        {
          label: 'Thêm SP (564:5186)',
          url: 'https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=564-5186',
        },
        {
          label: 'Chi tiết SP (571:3869)',
          url: 'https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=571-3869',
        },
      ]}
      summary="Tìm kiếm, lọc theo danh mục & trạng thái (Đang bán / Ngừng bán), Thêm/Sửa/Xóa sản phẩm, upload ảnh lưu vào public/uploads/ và nút chuyển sang Quản lý danh mục."
      dbTables={['products', 'categories']}
    />
  );
}
