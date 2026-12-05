/**
 * 🛠️ THÀNH VIÊN A — QUẢN LÝ KHUYẾN MÃI (VOUCHER, CHƯƠNG TRÌNH KM, COMBO)
 * Figma Nodes: 772:9350 (Voucher), 761:6264 (Chương trình KM), 733:7029 (Combo ưu đãi)
 */
import { AdminModulePlaceholder } from '@/components/admin/module-placeholder';

export default function AdminPromotionsPage() {
  return (
    <AdminModulePlaceholder
      title="Quản lý Khuyến mãi"
      route="/admin/promotions"
      figmaNodes={[
        {
          label: 'Mã giảm giá (772:9350)',
          url: 'https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=772-9350',
        },
        {
          label: 'Chương trình KM (761:6264)',
          url: 'https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=761-6264',
        },
        {
          label: 'Combo ưu đãi (733:7029)',
          url: 'https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=733-7029',
        },
      ]}
      summary="3 tab quản lý trọn bộ ưu đãi: Mã giảm giá (tiền cố định / %), Chương trình khuyến mãi (Mua X tặng Y) và Tạo/Sửa gói Combo sản phẩm."
      dbTables={['vouchers', 'promotions', 'combos', 'combo_items']}
    />
  );
}
