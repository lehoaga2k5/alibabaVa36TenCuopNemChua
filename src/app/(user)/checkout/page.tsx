/**
 * 👤 THÀNH VIÊN B — THANH TOÁN ĐƠN HÀNG (GUEST & MEMBER)
 * Figma Nodes: 694:5951, 522:3994, 575:3942 (Popup thành công), 503:2736 (Giỏ hàng nổi)
 */
import { UserModulePlaceholder } from '@/components/user/module-placeholder';

export default function UserCheckoutPage() {
  return (
    <UserModulePlaceholder
      title="Giỏ hàng & Thanh toán COD"
      route="/checkout"
      figmaNode="694:5951"
      figmaUrl="https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=694-5951"
      summary="Nhập thông tin người nhận (cho phép cả Guest Checkout), áp mã giảm giá, tự tính phí ship 30.000₫ (miễn phí từ 170.000₫), đặt hàng COD và hiện popup thành công."
      dbTables={['orders', 'order_items', 'order_status_logs', 'vouchers', 'inventory_batches']}
    />
  );
}
