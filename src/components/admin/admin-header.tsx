import { Bell, CircleUserRound } from 'lucide-react';

export function AdminHeader({ title }: { title?: string }) {
  return (
    <header className="h-20 bg-white border-b border-line px-8 flex items-center justify-between">
      <div className="text-sm text-muted">
        {title || 'Hệ thống quản trị cửa hàng Nem Chua 36'}
      </div>

      <div className="flex items-center gap-5">
        <button
          type="button"
          className="relative p-2 rounded-full text-ink-secondary hover:bg-surface transition-colors"
          aria-label="Thông báo"
        >
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-danger" />
        </button>

        <div className="flex items-center gap-2.5">
          <CircleUserRound className="w-8 h-8 text-ink-secondary" />
          <div className="text-sm">
            <div className="font-semibold text-ink leading-tight">Admin</div>
            <div className="text-xs text-muted">admin@nemchua36.vn</div>
          </div>
        </div>
      </div>
    </header>
  );
}
