'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  Boxes,
  ClipboardList,
  Globe,
  Home,
  Package,
  Settings,
  Star,
  TicketPercent,
  Users,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const ADMIN_NAV_ITEMS = [
  { href: '/admin', label: 'Tổng quan', icon: Home, exact: true },
  { href: '/admin/orders', label: 'Đơn hàng', icon: ClipboardList },
  { href: '/admin/products', label: 'Sản phẩm', icon: Package },
  { href: '/admin/warehouse', label: 'Kho hàng', icon: Boxes },
  { href: '/admin/customers', label: 'Khách hàng', icon: Users },
  { href: '/admin/promotions', label: 'Khuyến mãi', icon: TicketPercent },
  { href: '/admin/reports', label: 'Báo cáo', icon: BarChart3 },
  { href: '/admin/reviews', label: 'Đánh giá', icon: Star },
  { href: '/admin/website', label: 'Website', icon: Globe },
  { href: '/admin/settings', label: 'Cài đặt', icon: Settings },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 shrink-0 bg-white border-r border-line min-h-screen flex flex-col justify-between p-5">
      <div>
        <Link href="/admin" className="flex items-center gap-3 px-2 py-2 mb-6">
          <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold">
            36
          </div>
          <div>
            <div className="font-bold text-lg text-primary leading-tight">Nem Chua 36</div>
            <div className="text-xs text-muted">Hương vị xứ Thanh</div>
          </div>
        </Link>

        <nav className="space-y-1.5">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors',
                  active
                    ? 'bg-primary text-white shadow-xs'
                    : 'text-ink-secondary hover:bg-surface hover:text-primary'
                )}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-line text-xs text-muted px-2 space-y-1">
        <div>Phân khu Quản trị (Admin)</div>
        <Link href="/" className="text-primary font-semibold hover:underline inline-block">
          ← Xem giao diện Khách hàng
        </Link>
      </div>
    </aside>
  );
}
