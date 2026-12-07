import Link from 'next/link';
import { Bell, CircleUserRound, LogOut, MessageSquare } from 'lucide-react';
import { adminLogoutAction } from '@/actions/admin/engagement';

export function AdminHeader({ title }: { title?: string }) {
  return (
    <header className="h-16 bg-white/90 backdrop-blur border-b border-line/70 px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
      <div className="text-xs font-medium text-muted">
        {title || 'Bảng điều khiển quản trị · Nem Chua 36'}
      </div>

      <div className="flex items-center gap-4">
        <Link
          href="/admin/chat"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-line text-xs font-semibold text-ink-secondary hover:bg-surface"
          title="Hộp thư Chat khách hàng"
        >
          <MessageSquare className="w-4 h-4 text-primary" />
          <span>Chat</span>
        </Link>

        <Link
          href="/admin/orders?status=pending"
          className="relative p-2 rounded-full text-ink-secondary hover:bg-surface transition-colors"
          aria-label="Thông báo đơn chờ xác nhận"
          title="Đơn chờ xác nhận"
        >
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-danger" />
        </Link>

        <div className="flex items-center gap-2">
          <CircleUserRound className="w-8 h-8 text-ink" />
          <span className="font-bold text-sm text-ink">Admin</span>
        </div>

        <form action={adminLogoutAction}>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-line text-xs font-semibold text-ink-secondary hover:bg-danger-soft/50 hover:text-danger-dark transition-colors"
            title="Đăng xuất"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Đăng xuất</span>
          </button>
        </form>
      </div>
    </header>
  );
}
