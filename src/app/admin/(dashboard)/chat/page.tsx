/**
 * 🛠️ THÀNH VIÊN A — HỘP THƯ CHAT TƯ VẤN KHÁCH HÀNG
 * Liên thông bảng `chat_messages` với màn Chat của User (Node 657:8535)
 */

import Link from 'next/link';
import { asc, eq } from 'drizzle-orm';
import { MessageSquare } from 'lucide-react';
import { ChatReplyForm } from '@/components/admin/chat-reply-form';
import { db, chatMessages, users } from '@/db';
import { formatDateTimeVN } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function AdminChatPage() {
  const rows = await db
    .select({
      id: chatMessages.id,
      sessionId: chatMessages.sessionId,
      userId: chatMessages.userId,
      senderRole: chatMessages.senderRole,
      content: chatMessages.content,
      relatedOrderCode: chatMessages.relatedOrderCode,
      createdAt: chatMessages.createdAt,
      customerName: users.fullName,
      customerCode: users.code,
    })
    .from(chatMessages)
    .leftJoin(users, eq(chatMessages.userId, users.id))
    .orderBy(asc(chatMessages.createdAt), asc(chatMessages.id));

  const sessionsMap = new Map<
    string,
    {
      sessionId: string;
      userId: number | null;
      customerName: string;
      customerCode: string | null;
      relatedOrderCode: string | null;
      messages: typeof rows;
    }
  >();

  for (const row of rows) {
    const existing = sessionsMap.get(row.sessionId);
    if (existing) {
      existing.messages.push(row);
      if (row.relatedOrderCode) existing.relatedOrderCode = row.relatedOrderCode;
    } else {
      sessionsMap.set(row.sessionId, {
        sessionId: row.sessionId,
        userId: row.userId,
        customerName: row.customerName ?? `Khách (${row.sessionId})`,
        customerCode: row.customerCode ?? null,
        relatedOrderCode: row.relatedOrderCode,
        messages: [row],
      });
    }
  }

  const sessions = Array.from(sessionsMap.values());

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-ink">Chat tư vấn khách hàng</h1>
        <p className="text-sm text-muted mt-1">
          Theo dõi các hội thoại từ Storefront và gửi phản hồi trực tiếp cho khách hàng
        </p>
      </div>

      {sessions.length === 0 ? (
        <div className="bg-white rounded-2xl border border-line p-10 text-center text-muted">
          Chưa có phiên trò chuyện nào.
        </div>
      ) : (
        <div className="grid gap-6">
          {sessions.map((sess) => (
            <section
              key={sess.sessionId}
              className="bg-white rounded-2xl border border-line p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
                <div className="flex items-center gap-2.5">
                  <MessageSquare className="w-5 h-5 text-primary" />
                  <div>
                    <div className="font-bold text-ink">
                      {sess.customerName}{' '}
                      {sess.customerCode && (
                        <Link
                          href={`/admin/customers/${sess.customerCode}`}
                          className="text-xs font-mono text-primary hover:underline ml-1"
                        >
                          ({sess.customerCode})
                        </Link>
                      )}
                    </div>
                    <div className="text-xs text-muted">Phiên chat: {sess.sessionId}</div>
                  </div>
                </div>

                {sess.relatedOrderCode && (
                  <Link
                    href={`/admin/orders/${sess.relatedOrderCode}`}
                    className="px-3 py-1 rounded-full bg-primary-soft/50 text-primary text-xs font-semibold hover:bg-primary-soft"
                  >
                    Đơn liên quan: #{sess.relatedOrderCode} ›
                  </Link>
                )}
              </div>

              <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                {sess.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex flex-col ${
                      m.senderRole === 'shop' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-xl rounded-2xl px-4 py-2.5 text-sm ${
                        m.senderRole === 'shop'
                          ? 'bg-primary text-white'
                          : 'bg-surface text-ink'
                      }`}
                    >
                      {m.content}
                    </div>
                    <span className="text-[11px] text-muted mt-1 px-1">
                      {m.senderRole === 'shop' ? 'Cửa hàng' : sess.customerName} ·{' '}
                      {formatDateTimeVN(m.createdAt)}
                    </span>
                  </div>
                ))}
              </div>

              <ChatReplyForm
                sessionId={sess.sessionId}
                userId={sess.userId}
                relatedOrderCode={sess.relatedOrderCode}
              />
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
