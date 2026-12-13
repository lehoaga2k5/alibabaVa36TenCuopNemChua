import { CartDrawer } from '@/components/user/cart-drawer';
import { CartProvider } from '@/components/user/cart-provider';
import { ChatFloatButton } from '@/components/user/chat-float-button';
import { HideOnAuthPages } from '@/components/user/site-chrome';
import { UserFooter } from '@/components/user/user-footer';
import { UserHeader } from '@/components/user/user-header';
import './user-shell.css';

export default function UserStorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CartProvider>
      <div className="user-shell min-h-screen flex flex-col bg-[#FBF5EA] text-ink">
        <HideOnAuthPages>
          <UserHeader />
        </HideOnAuthPages>
        <main className="flex-1">{children}</main>
        <HideOnAuthPages>
          <UserFooter />
        </HideOnAuthPages>
      </div>
      <CartDrawer />
      <ChatFloatButton />
    </CartProvider>
  );
}
