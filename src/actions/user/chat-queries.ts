/**
 * Đọc dữ liệu Chat (chạy trên server, không có 'use server').
 *
 * Bảng chat_messages dùng chung với ADMIN: ADMIN gom tin nhắn theo session_id và trả lời
 * bằng chính session_id + user_id đó (xem src/actions/admin/engagement.ts → replyChatAction).
 * - Thành viên: đọc mọi tin có user_id = tài khoản. Gửi tiếp vào phiên gần nhất (để ADMIN thấy một cuộc trò chuyện),
 *   chưa có thì tạo phiên "kh-<mã khách hàng>".
 * - Khách vãng lai: phiên "g-<uuid ngẫu nhiên>" lưu trong cookie httpOnly; chỉ đọc tin có session_id đó và user_id rỗng,
 *   nên khách không thể đọc tin nhắn của thành viên dù tự sửa cookie.
 */

import { and, asc, desc, eq, isNull } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { chatMessages, db } from '@/db';
import type { ChatMessageView } from '@/components/user/chat-rules';
import type { OrderStatus } from '@/components/user/order-status';
import { canAccessOrder } from './order-access';
import { findOrderByCode, normalizeOrderCode } from './order-queries';
import type { CurrentCustomer } from './session';

export const GUEST_CHAT_COOKIE = 'nc36_chat_session';
const GUEST_SESSION_PATTERN = /^g-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const MAX_MESSAGES = 200;

export interface ChatIdentity {
  userId: number | null;
  /** null: khách vãng lai chưa gửi tin nào (chưa có cookie). */
  sessionId: string | null;
}

export async function getChatIdentity(customer: CurrentCustomer | null): Promise<ChatIdentity> {
  if (customer) {
    const [latest] = await db
      .select({ sessionId: chatMessages.sessionId })
      .from(chatMessages)
      .where(eq(chatMessages.userId, customer.id))
      .orderBy(desc(chatMessages.createdAt), desc(chatMessages.id))
      .limit(1);
    return { userId: customer.id, sessionId: latest?.sessionId ?? `kh-${customer.code}` };
  }
  const raw = (await cookies()).get(GUEST_CHAT_COOKIE)?.value ?? '';
  return { userId: null, sessionId: GUEST_SESSION_PATTERN.test(raw) ? raw : null };
}

function threadFilter(identity: ChatIdentity) {
  if (identity.userId !== null) return eq(chatMessages.userId, identity.userId);
  return and(eq(chatMessages.sessionId, identity.sessionId ?? ''), isNull(chatMessages.userId));
}

export async function getChatMessages(identity: ChatIdentity): Promise<ChatMessageView[]> {
  if (identity.userId === null && !identity.sessionId) return [];
  const rows = await db
    .select({
      id: chatMessages.id,
      role: chatMessages.senderRole,
      content: chatMessages.content,
      createdAt: chatMessages.createdAt,
    })
    .from(chatMessages)
    .where(threadFilter(identity))
    .orderBy(desc(chatMessages.createdAt), desc(chatMessages.id))
    .limit(MAX_MESSAGES);
  return rows.reverse();
}

/** Mã đơn liên quan gần nhất trong cuộc trò chuyện (giống cách ADMIN hiển thị "Đơn liên quan"). */
export async function getLatestRelatedOrderCode(identity: ChatIdentity): Promise<string | null> {
  if (identity.userId === null && !identity.sessionId) return null;
  const rows = await db
    .select({ code: chatMessages.relatedOrderCode })
    .from(chatMessages)
    .where(threadFilter(identity))
    .orderBy(asc(chatMessages.createdAt), asc(chatMessages.id));
  return rows.reduce<string | null>((last, row) => row.code ?? last, null);
}

export interface RelatedOrderCard {
  code: string;
  status: OrderStatus;
  itemName: string;
  imageUrl: string;
  quantity: number;
  otherItems: number;
}

/** Thẻ "Đơn hàng liên quan": chỉ trả về khi người đang xem có quyền xem đơn đó. */
export async function getRelatedOrderCard(
  rawCode: string | null,
  customer: CurrentCustomer | null
): Promise<RelatedOrderCard | null> {
  const code = normalizeOrderCode(rawCode ?? '');
  if (!code) return null;
  const order = await findOrderByCode(code);
  if (!order || !(await canAccessOrder(order, customer?.id ?? null))) return null;
  const first = order.items[0];
  return {
    code: order.code,
    status: order.status,
    itemName: first?.name ?? 'Đơn hàng',
    imageUrl: first?.imageUrl ?? '',
    quantity: first?.quantity ?? 0,
    otherItems: Math.max(order.items.length - 1, 0),
  };
}
