/**
 * 👤 THÀNH VIÊN B — ĐƠN HÀNG CỦA TÔI
 * Figma Node: 648:8280
 */
import { UserModulePlaceholder } from '@/components/user/module-placeholder';

export default function UserOrdersPage() {
  return (
    <UserModulePlaceholder
      title="Đơn hàng của tôi"
      route="/account/orders"
      figmaNode="648:8280"
      figmaUrl="https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=648-8280"
      summary="Danh sách lịch sử đơn mua hàng của khách, lọc theo trạng thái và cho phép hủy đơn khi còn ở trạng thái Chờ xác nhận."
      dbTables={['orders', 'order_items']}
    />
  );
}
