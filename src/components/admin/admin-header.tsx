import Link from 'next/link';
import { Bell, CircleUserRound, LogOut, MessageSquare } from 'lucide-react';
import { adminLogoutAction } from '@/actions/admin/engagement';

export function AdminHeader({ title }: { title?: string }) {
  return (
    <header className="h-20 bg-white border-b border-line px-8 flex items-center justify-between gap-4">
      <div className="text-sm text-muted">
        {title || 'Hệ thống quản trị cửa hàng Nem Chua 36'}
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
          aria-label="Đơn chờ xác nhận"
          title="Đơn chờ xác nhận"
        >
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-danger" />
        </Link>

        <div className="flex items-center gap-2.5">
          <CircleUserRound className="w-8 h-8 text-ink-secondary" />
          <div className="text-sm">
            <div className="font-semibold text-ink leading-tight">Admin</div>
            <div className="text-xs text-muted">admin@nemchua36.vn</div>
          </div>
        </div>

        <form action={adminLogoutAction}>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-line text-xs font-semibold text-ink-secondary hover:bg-danger-soft/50 hover:text-danger-dark transition-colors"
            title="Đăng xuất Admin"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Đăng xuất</span>
          </button>
        </form>
      </div>
    </header>
  );
}
