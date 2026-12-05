/**
 * 🛠️ THÀNH VIÊN A — CHI TIẾT & XỬ LÝ ĐƠN HÀNG ADMIN
 * Figma Nodes: 309:1088, 417:2737, 845:15500
 */
import { AdminModulePlaceholder } from '@/components/admin/module-placeholder';

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return (
    <AdminModulePlaceholder
      title={`Chi tiết đơn hàng #${code}`}
      route={`/admin/orders/${code}`}
      figmaNodes={[
        {
          label: 'Chờ xác nhận (309:1088)',
          url: 'https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=309-1088',
        },
        {
          label: 'Đã giao (845:15500)',
          url: 'https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=845-15500',
        },
      ]}
      summary="Hiển thị bảng sản phẩm trong đơn, thông tin người nhận, lịch sử giao hàng và các nút hành động: Xác nhận đơn → Giao hàng → Xác nhận Đã giao & Thu COD (kèm tự động trừ lô kho FEFO)."
      dbTables={['orders', 'order_items', 'order_status_logs', 'inventory_batches']}
    />
  );
}
