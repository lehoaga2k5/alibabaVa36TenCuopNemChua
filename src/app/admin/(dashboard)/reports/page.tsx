/**
 * 🛠️ THÀNH VIÊN A — BÁO CÁO & THỐNG KÊ
 * Figma Nodes: 809:9577 (Báo cáo kinh doanh), 809:9680 (Hàng hóa & Khách hàng)
 */
import { AdminModulePlaceholder } from '@/components/admin/module-placeholder';

export default function AdminReportsPage() {
  return (
    <AdminModulePlaceholder
      title="Báo cáo & Thống kê"
      route="/admin/reports"
      figmaNodes={[
        {
          label: 'Báo cáo kinh doanh (809:9577)',
          url: 'https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=809-9577',
        },
        {
          label: 'Hàng hóa & KH (809:9680)',
          url: 'https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=809-9680',
        },
      ]}
      summary="Biểu đồ doanh thu & số đơn theo tuần, top sản phẩm bán chạy, tỷ lệ khách quay lại và nút xuất báo cáo CSV."
      dbTables={['orders', 'order_items', 'products', 'users']}
    />
  );
}
