import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { AdminHeader } from '@/components/admin/admin-header';
import { AdminSidebar } from '@/components/admin/admin-sidebar';

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if ((await getSession())?.role !== 'admin') redirect('/admin/login');
  return (
    <div className="min-h-screen flex bg-[#F8F9FA] text-ink">
      <AdminSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader />
        <main className="flex-1 p-8">{children}</main>
      </div>
    </div>
  );
}
