/**
 * 👤 THÀNH VIÊN B — TRANG COMBO ƯU ĐÃI
 * Figma Node: 658:5400
 */
import { UserModulePlaceholder } from '@/components/user/module-placeholder';

export default function UserCombosPage() {
  return (
    <UserModulePlaceholder
      title="Combo ưu đãi & Quà biếu xứ Thanh"
      route="/combos"
      figmaNode="658:5400"
      figmaUrl="https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=658-5400"
      summary="Danh sách các set Combo tiết kiệm (Combo Thử Vị, Đủ Vị Xứ Thanh, Đại Gia Đình) kèm thành phần từng món trong combo."
      dbTables={['combos', 'combo_items', 'products']}
    />
  );
}
