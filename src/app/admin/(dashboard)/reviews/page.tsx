/**
 * 🛠️ THÀNH VIÊN A — QUẢN LÝ & PHẢN HỒI ĐÁNH GIÁ
 * Figma Nodes: 749:6137 (Danh sách), 752:6182 (Chi tiết & Phản hồi)
 */
import { AdminModulePlaceholder } from '@/components/admin/module-placeholder';

export default function AdminReviewsPage() {
  return (
    <AdminModulePlaceholder
      title="Quản lý Đánh giá khách hàng"
      route="/admin/reviews"
      figmaNodes={[
        {
          label: 'Danh sách đánh giá (749:6137)',
          url: 'https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=749-6137',
        },
        {
          label: 'Chi tiết & Phản hồi (752:6182)',
          url: 'https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=752-6182',
        },
      ]}
      summary="Lọc đánh giá Tất cả / Chờ xử lý / Đã phản hồi, lọc theo số sao, gửi phản hồi chính thức của cửa hàng và chọn đánh giá tiêu biểu hiển thị ngoài Trang chủ."
      dbTables={['reviews', 'products', 'users']}
    />
  );
}
