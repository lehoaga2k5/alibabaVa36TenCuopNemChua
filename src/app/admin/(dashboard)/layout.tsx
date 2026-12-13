import { AdminHeader } from '@/components/admin/admin-header';
import { AdminSidebar } from '@/components/admin/admin-sidebar';

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { redirect } = await import('next/navigation');
  const { getSession } = await import('@/lib/auth');
  if ((await getSession())?.role !== 'admin') redirect('/admin/login');

  return (
    <div className="min-h-screen flex bg-[#F8FAF9] text-ink">
      <AdminSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader />
        <main className="flex-1 px-8 py-6">{children}</main>
      </div>
    </div>
  );
}
