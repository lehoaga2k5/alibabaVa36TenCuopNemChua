/**
 * 👤 THÀNH VIÊN B — VIẾT ĐÁNH GIÁ SẢN PHẨM
 * Figma Node: 657:7377 & 657:8828
 */
import { UserModulePlaceholder } from '@/components/user/module-placeholder';

export default function UserReviewsPage() {
  return (
    <UserModulePlaceholder
      title="Đánh giá sản phẩm đã mua"
      route="/account/reviews"
      figmaNode="657:7377"
      figmaUrl="https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=657-7377"
      summary="Chấm sao (1–5) và gửi nhận xét cho các sản phẩm thuộc đơn hàng Đã giao."
      dbTables={['reviews', 'orders', 'products']}
    />
  );
}
