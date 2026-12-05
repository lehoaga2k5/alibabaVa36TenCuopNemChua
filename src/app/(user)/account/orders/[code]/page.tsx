/**
 * 👤 THÀNH VIÊN B — THEO DÕI TIẾN TRÌNH ĐƠN HÀNG
 * Figma Node: 649:8760
 */
import { UserModulePlaceholder } from '@/components/user/module-placeholder';

export default async function UserOrderTrackingPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return (
    <UserModulePlaceholder
      title={`Theo dõi đơn hàng #${code}`}
      route={`/account/orders/${code}`}
      figmaNode="649:8760"
      figmaUrl="https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=649-8760"
      summary="Timeline trạng thái giao hàng chi tiết và thông tin sản phẩm, tổng tiền thanh toán COD."
      dbTables={['orders', 'order_items', 'order_status_logs']}
    />
  );
}
