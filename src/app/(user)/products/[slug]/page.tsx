/**
 * 👤 THÀNH VIÊN B — CHI TIẾT SẢN PHẨM
 * Figma Node: 432:2272
 */
import { UserModulePlaceholder } from '@/components/user/module-placeholder';

export default async function UserProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <UserModulePlaceholder
      title={`Chi tiết sản phẩm (${slug})`}
      route={`/products/${slug}`}
      figmaNode="432:2272"
      figmaUrl="https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=432-2272"
      summary="Hiển thị ảnh sản phẩm, giá bán, chọn số lượng, tab Mô tả / Thành phần / Bảo quản – Hạn dùng, danh sách đánh giá sao từ khách đã mua và sản phẩm gợi ý."
      dbTables={['products', 'reviews', 'users']}
    />
  );
}
