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
  {
    href: '/admin/products',
    label: 'Sản phẩm',
    icon: Package,
    extraPrefixes: ['/admin/categories'],
  },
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
    <aside className="w-60 shrink-0 bg-white border-r border-line/70 sticky top-0 h-screen flex flex-col justify-between px-4 py-5 overflow-y-auto">
      <div>
        <Link href="/admin" className="flex items-center px-2 py-1 mb-6">
          <img
            src="/images/logo-nemchua36.png"
            alt="Nem Chua 36 - Hương vị xứ Thanh"
            className="h-11 w-auto object-contain"
          />
        </Link>

        <nav className="space-y-1">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname === item.href ||
                pathname.startsWith(`${item.href}/`) ||
                (item.extraPrefixes?.some(
                  (p) => pathname === p || pathname.startsWith(`${p}/`)
                ) ??
                  false);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors',
                  active
                    ? 'bg-primary text-white shadow-xs'
                    : 'text-ink-secondary hover:bg-surface hover:text-primary'
                )}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 mt-4 border-t border-line/70 text-xs text-muted px-2 space-y-1">
        <div>Quản trị Nem Chua 36</div>
        <Link href="/" className="text-primary font-semibold hover:underline inline-block">
          ← Xem giao diện Khách hàng
        </Link>
      </div>
    </aside>
  );
}
