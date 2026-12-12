'use server';

/**
 * Gửi / đọc tin nhắn Chat của khách. Không có trả lời tự động:
 * tin của shop chỉ xuất hiện khi ADMIN trả lời ở trang /admin/chat.
 */

import { randomUUID } from 'node:crypto';
import { and, desc, eq, gte, isNull } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { chatMessages, db } from '@/db';
import { CHAT_MAX_LENGTH, type ChatMessageView } from '@/components/user/chat-rules';
import { getChatIdentity, getChatMessages, GUEST_CHAT_COOKIE } from './chat-queries';
import { canAccessOrder } from './order-access';
import { findOrderByCode, normalizeOrderCode } from './order-queries';
import { getCurrentCustomer } from './session';

export interface ChatResult {
  ok: boolean;
  message?: string;
  messages?: ChatMessageView[];
}

/** Tối đa 10 tin trong 1 phút cho mỗi cuộc trò chuyện, để tránh spam. */
const RATE_LIMIT = 10;

export async function sendChatMessageAction(rawContent: unknown, rawOrderCode: unknown): Promise<ChatResult> {
  const content = typeof rawContent === 'string' ? rawContent.trim() : '';
  if (!content) return { ok: false, message: 'Vui lòng nhập nội dung tin nhắn.' };
  if (content.length > CHAT_MAX_LENGTH) {
    return { ok: false, message: `Tin nhắn tối đa ${CHAT_MAX_LENGTH} ký tự.` };
  }

  const customer = await getCurrentCustomer();
  const identity = await getChatIdentity(customer);
  let sessionId = identity.sessionId;
  if (!sessionId) {
    // Khách vãng lai gửi tin đầu tiên: tạo phiên ngẫu nhiên, lưu cookie httpOnly 180 ngày.
    sessionId = `g-${randomUUID()}`;
    (await cookies()).set(GUEST_CHAT_COOKIE, sessionId, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 180,
    });
  }

  // Chỉ gắn mã đơn khi người gửi thật sự có quyền xem đơn đó.
  let relatedOrderCode: string | null = null;
  const code = normalizeOrderCode(typeof rawOrderCode === 'string' ? rawOrderCode : '');
  if (code) {
    const order = await findOrderByCode(code);
    if (order && (await canAccessOrder(order, customer?.id ?? null))) relatedOrderCode = order.code;
  }

  const sameThread =
    identity.userId !== null
      ? eq(chatMessages.userId, identity.userId)
      : and(eq(chatMessages.sessionId, sessionId), isNull(chatMessages.userId));
  const oneMinuteAgo = new Date(Date.now() - 60_000).toISOString();
  const recent = await db
    .select({ content: chatMessages.content, createdAt: chatMessages.createdAt })
    .from(chatMessages)
    .where(and(sameThread, eq(chatMessages.senderRole, 'customer'), gte(chatMessages.createdAt, oneMinuteAgo)))
    .orderBy(desc(chatMessages.createdAt));
  if (recent.length >= RATE_LIMIT) {
    return { ok: false, message: 'Bạn gửi hơi nhanh. Vui lòng đợi một chút rồi gửi tiếp.' };
  }
  // Bấm gửi 2 lần liên tiếp cùng một nội dung trong 10 giây: chỉ lưu 1 lần.
  const duplicate = recent[0] && recent[0].content === content && Date.now() - Date.parse(recent[0].createdAt) < 10_000;

  if (!duplicate) {
    await db.insert(chatMessages).values({
      sessionId,
      userId: customer?.id ?? null,
      senderRole: 'customer',
      content,
      relatedOrderCode,
      createdAt: new Date().toISOString(),
    });
  }

  return { ok: true, messages: await getChatMessages({ userId: identity.userId, sessionId }) };
}

/** Đọc lại cuộc trò chuyện (trang Chat gọi định kỳ để thấy câu trả lời mới của shop). */
export async function fetchChatMessagesAction(): Promise<ChatResult> {
  const identity = await getChatIdentity(await getCurrentCustomer());
  return { ok: true, messages: await getChatMessages(identity) };
}
