/**
 * 👤 THÀNH VIÊN B — CHAT VỚI CỬA HÀNG
 * Figma Node: 657:8535
 */
import { UserModulePlaceholder } from '@/components/user/module-placeholder';

export default function UserChatPage() {
  return (
    <UserModulePlaceholder
      title="Chat tư vấn trực tuyến với Nem Chua 36"
      route="/chat"
      figmaNode="657:8535"
      figmaUrl="https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=657-8535"
      summary="Khung hội thoại kèm các nút câu hỏi thường gặp (Còn hàng không? Phí ship? Thời gian nhận? Đổi trả?) và thẻ đơn hàng liên quan bên phải."
      dbTables={['chat_messages', 'orders']}
    />
  );
}
