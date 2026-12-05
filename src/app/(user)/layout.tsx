import { UserFooter } from '@/components/user/user-footer';
import { UserHeader } from '@/components/user/user-header';

export default function UserStorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-cream text-ink">
      <UserHeader />
      <main className="flex-1">{children}</main>
      <UserFooter />
    </div>
  );
}
