/**
 * Quy tắc dùng chung cho trang Chat (server và trình duyệt đều dùng, không đụng database).
 */

/** Giống giới hạn bên ADMIN (replyChatAction: tối đa 600 ký tự). */
export const CHAT_MAX_LENGTH = 600;

export interface ChatMessageView {
  id: number;
  role: 'customer' | 'shop';
  content: string;
  createdAt: string;
}

/** Câu hỏi thường gặp trong Figma 657:8583. Bấm vào sẽ gửi đúng câu hỏi đó cho shop (shop trả lời thật). */
export const FAQ_QUESTIONS = [
  { text: 'Còn hàng không?', icon: '/images/user/chat-faq-message.svg' },
  { text: 'Phí giao hàng bao nhiêu?', icon: '/images/user/chat-faq-truck.svg' },
  { text: 'Thời gian nhận hàng?', icon: '/images/user/chat-faq-box.svg' },
  { text: 'Đổi trả như thế nào?', icon: '/images/user/chat-faq-return.svg' },
] as const;

function minutesVN(date: Date): number {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return get('hour') * 60 + get('minute');
}

/**
 * Shop có đang trong giờ làm việc không, đọc từ chuỗi giờ ADMIN nhập ở CMS (VD "08:00 – 21:00 (Hằng ngày)").
 * Không đọc được giờ thì coi như đang hoạt động.
 */
export function isOpenNow(hours: string, now: Date = new Date()): boolean {
  const match = hours.match(/(\d{1,2}):(\d{2})\s*[–-]\s*(\d{1,2}):(\d{2})/);
  if (!match) return true;
  const [, h1, m1, h2, m2] = match.map(Number);
  const current = minutesVN(now);
  return current >= h1 * 60 + m1 && current < h2 * 60 + m2;
}

/** "YYYY-MM-DD" theo giờ Việt Nam, để nhóm tin nhắn theo ngày. */
export function dayKeyVN(iso: string): string {
  return new Date(iso).toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' });
}

/** Nhãn ngày trên dải phân cách: "Hôm nay", "Hôm qua" hoặc "05/12/2026". */
export function dayLabelVN(iso: string, now: Date = new Date()): string {
  const key = dayKeyVN(iso);
  if (key === dayKeyVN(now.toISOString())) return 'Hôm nay';
  if (key === dayKeyVN(new Date(now.getTime() - 86_400_000).toISOString())) return 'Hôm qua';
  const [year, month, day] = key.split('-');
  return `${day}/${month}/${year}`;
}

/** "10:08" theo giờ Việt Nam. */
export function timeVN(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
}
