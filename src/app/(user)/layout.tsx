import { CartDrawer } from '@/components/user/cart-drawer';
import { CartProvider } from '@/components/user/cart-provider';
import { ChatFloatButton } from '@/components/user/chat-float-button';
import { UserFooter } from '@/components/user/user-footer';
import { UserHeader } from '@/components/user/user-header';

export default function UserStorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CartProvider>
      <div className="min-h-screen flex flex-col bg-[#FBF5EA] text-ink">
        <UserHeader />
        <main className="flex-1">{children}</main>
        <UserFooter />
      </div>
      <CartDrawer />
      <ChatFloatButton />
    </CartProvider>
  );
}
