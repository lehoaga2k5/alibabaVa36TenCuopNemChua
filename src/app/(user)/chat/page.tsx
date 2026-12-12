/**
 * Chat với cửa hàng — Figma 657:8535.
 * Đường dẫn: /chat hoặc /chat?order=NC000138 (từ nút "Liên hệ shop" ở trang đơn hàng).
 * Khách vãng lai cũng chat được; thành viên đăng nhập thì ADMIN thấy tên và mã khách hàng.
 */
import type { Metadata } from 'next';
import { Roboto } from 'next/font/google';
import {
  getChatIdentity,
  getChatMessages,
  getLatestRelatedOrderCode,
  getRelatedOrderCard,
} from '@/actions/user/chat-queries';
import { getCurrentCustomer } from '@/actions/user/session';
import { getHomeBlocks } from '@/actions/user/site-content';
import { AccountHero } from '@/components/user/account-hero';
import { isOpenNow } from '@/components/user/chat-rules';
import { ChatView } from '@/components/user/chat-view';

export const metadata: Metadata = { title: 'Chat với Nem Chua 36' };

// Figma trang Chat dùng Roboto (các trang khác dùng Be Vietnam Pro).
const roboto = Roboto({ subsets: ['latin', 'vietnamese'], weight: ['400', '500', '600', '700'], display: 'swap' });

export default async function UserChatPage({ searchParams }: { searchParams: Promise<{ order?: string }> }) {
  const { order } = await searchParams;
  const customer = await getCurrentCustomer();
  const identity = await getChatIdentity(customer);
  const [messages, latestCode, blocks] = await Promise.all([
    getChatMessages(identity),
    getLatestRelatedOrderCode(identity),
    getHomeBlocks(),
  ]);

  // Đơn trên đường dẫn (nếu có quyền xem) được ưu tiên, sau đó là đơn đã nhắc trong cuộc trò chuyện.
  const fromLink = await getRelatedOrderCard(order ?? null, customer);
  const relatedOrder = fromLink ?? (await getRelatedOrderCard(latestCode, customer));

  return (
    <>
      <AccountHero
        title="Chat với Nem Chua 36"
        subtitle="Liên hệ trực tiếp với cửa hàng để được tư vấn và hỗ trợ nhanh nhất."
        subtitleClassName={`${roboto.className} mt-2 text-base leading-[21px] text-[#535F6C] md:mt-0 md:text-[16.9px]`}
      />
      <ChatView
        initialMessages={messages}
        orderCode={fromLink?.code ?? null}
        relatedOrder={relatedOrder}
        open={isOpenNow(blocks.footer.hours)}
        hours={blocks.footer.hours.replace(/\s*\(.*\)\s*$/, '')}
        phone={blocks.footer.phone}
        fontClassName={roboto.className}
      />
    </>
  );
}
