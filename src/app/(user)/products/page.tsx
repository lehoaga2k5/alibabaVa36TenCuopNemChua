/**
 * 👤 THÀNH VIÊN B — DANH SÁCH SẢN PHẨM
 * Figma Node: 263:36362
 */
import { UserModulePlaceholder } from '@/components/user/module-placeholder';

export default function UserProductsPage() {
  return (
    <UserModulePlaceholder
      title="Danh sách sản phẩm & Bộ lọc"
      route="/products"
      figmaNode="263:36362"
      figmaUrl="https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=263-36362"
      summary="Tìm kiếm theo tên món, sắp xếp giá, hiển thị theo nhóm danh mục (Nem & Món từ nem, Combo ưu đãi, Đặc sản Thanh Hóa) và thêm nhanh vào giỏ hàng."
      dbTables={['products', 'categories', 'combos']}
    />
  );
}
