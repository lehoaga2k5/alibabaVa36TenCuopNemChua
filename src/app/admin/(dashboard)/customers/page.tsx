/**
 * 🛠️ THÀNH VIÊN A — QUẢN LÝ KHÁCH HÀNG (CRM)
 * Figma Nodes: 835:11334 (Danh sách), 840:11589 (Chi tiết khách hàng)
 */
import { AdminModulePlaceholder } from '@/components/admin/module-placeholder';

export default function AdminCustomersPage() {
  return (
    <AdminModulePlaceholder
      title="Quản lý Khách hàng"
      route="/admin/customers"
      figmaNodes={[
        {
          label: 'Danh sách KH (835:11334)',
          url: 'https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=835-11334',
        },
        {
          label: 'Hồ sơ chi tiết KH (840:11589)',
          url: 'https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=840-11589',
        },
      ]}
      summary="Thống kê phân nhóm Khách mới / Thân thiết / VIP, tra cứu theo mã KH hoặc SĐT, xem chi tiết tổng chi tiêu, lịch sử đơn mua và đánh giá đã viết."
      dbTables={['users', 'orders', 'reviews']}
    />
  );
}
