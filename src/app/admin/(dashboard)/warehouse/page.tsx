/**
 * 🛠️ THÀNH VIÊN A — KHO HÀNG & QUẢN LÝ LÔ HẠN SỬ DỤNG (FEFO)
 * Figma Nodes: 841:13049 (Tổng quan kho), 842:13592 (Quản lý lô), 841:13046 (Chi tiết lô), 841:13044 (Điều chỉnh kho)
 */
import { AdminModulePlaceholder } from '@/components/admin/module-placeholder';

export default function AdminWarehousePage() {
  return (
    <AdminModulePlaceholder
      title="Kho hàng & Quản lý Lô Hạn sử dụng"
      route="/admin/warehouse"
      figmaNodes={[
        {
          label: 'Tổng quan kho (841:13049)',
          url: 'https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=841-13049',
        },
        {
          label: 'Quản lý lô SP (842:13592)',
          url: 'https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=842-13592',
        },
        {
          label: 'Điều chỉnh Nhập/Xuất (841:13044)',
          url: 'https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=841-13044',
        },
      ]}
      summary="3 tab nghiệp vụ đặc thù thực phẩm: Tổng quan kho (biến động 7 ngày & cảnh báo hạn dùng), Danh sách Lô sản phẩm (mã lô, ngày nhập, HSD) và Tạo phiếu Nhập kho / Xuất kho / Điều chỉnh."
      dbTables={['inventory_batches', 'inventory_transactions', 'products']}
    />
  );
}
