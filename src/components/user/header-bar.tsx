'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronRight, LayoutDashboard, LogOut, Package, UserRound } from 'lucide-react';
import { logoutAction } from '@/actions/user/auth';
import { useCart } from './cart-provider';
import { CONTAINER } from './format';

const NAV_ITEMS = [
  { href: '/', label: 'Trang chủ' },
  { href: '/products', label: 'Sản phẩm' },
  { href: '/#ve-chung-toi', label: 'Về chúng tôi' },
  { href: '/#tin-tuc', label: 'Tin tức' },
  { href: '/contact', label: 'Liên hệ' },
];

function isActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/';
  if (href.startsWith('/#')) return false;
  return pathname === href || pathname.startsWith(`${href}/`) || (href === '/products' && pathname === '/combos');
}

type HeaderAccount = { fullName: string; email: string; role: 'customer' | 'admin' };

export function HeaderBar({ account }: { account: HeaderAccount | null }) {
  const pathname = usePathname();
  const { totalQuantity, openCart } = useCart();
  // Thanh điều hướng dính ở mép trên khi cuộn; có bóng mờ nhẹ để tách khỏi nội dung bên dưới.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 4);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 bg-[#FBF5EA] transition-shadow duration-200 ${
        scrolled ? 'shadow-[0_4px_16px_rgba(66,51,33,0.10)]' : ''
      }`}
    >
      <div className={`${CONTAINER} h-24 flex items-center justify-between gap-4 xl:gap-6`}>
        <Link href="/" className="flex items-center gap-2 shrink-0" aria-label="Nem Chua 36 – Trang chủ">
          <span className="relative block w-[76px] h-12">
            <img src="/images/user/logo-arc.svg" alt="" className="absolute left-0 top-0 w-16 h-10" />
            <img
              src="/images/user/logo-mark.webp"
              alt=""
              className="absolute left-[3px] top-1 w-[73px] h-11 object-contain"
            />
          </span>
          <span className="flex flex-col">
            <span className="text-xl leading-7 font-semibold text-primary sm:text-2xl sm:leading-8">Nem Chua 36</span>
            <span className="text-xs leading-4 font-medium text-ink-secondary">Hương vị xứ Thanh</span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-5 xl:gap-10" aria-label="Điều hướng chính">
          {NAV_ITEMS.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`py-2 text-base leading-6 whitespace-nowrap border-b-2 transition-colors ${
                  active
                    ? 'font-semibold text-primary border-primary'
                    : 'text-ink border-transparent hover:text-primary'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 sm:gap-4 xl:gap-[124px]">
          {account ? (
            <AccountMenu key={pathname} account={account} />
          ) : (
            <>
              {/* Màn hẹp (dưới 640px) không đủ chỗ cho 2 link chữ: chỉ hiện biểu tượng Đăng nhập. */}
              <Link
                href="/login"
                aria-label="Đăng nhập"
                className="grid size-9 place-items-center rounded-full bg-[#EFF3D9] sm:hidden"
              >
                <UserRound className="size-6 text-primary" strokeWidth={1.75} />
              </Link>
              <div className="hidden items-center whitespace-nowrap text-sm leading-5 text-black sm:flex">
              <Link href="/register" className="px-[10px] border-r border-black hover:text-primary">
                Đăng ký
              </Link>
              <Link href="/login" className="px-[10px] hover:text-primary">
                Đăng nhập
              </Link>
              </div>
            </>
          )}

          <button
            type="button"
            onClick={openCart}
            className="relative size-9 shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-primary"
            aria-label={`Mở giỏ hàng (${totalQuantity} sản phẩm)`}
          >
            <img src="/images/user/icon-cart.svg" alt="" className="size-9" />
            {totalQuantity > 0 && (
              <span className="absolute left-6 top-0 min-w-4 h-4 px-1 rounded-full bg-[red] text-white text-xs leading-4 text-center">
                {totalQuantity > 99 ? '99+' : totalQuantity}
              </span>
            )}
          </button>
        </div>
      </div>

      <nav className={`${CONTAINER} lg:hidden flex gap-5 overflow-x-auto pb-3 text-sm`} aria-label="Điều hướng chính">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`whitespace-nowrap ${isActive(pathname, item.href) ? 'font-semibold text-primary' : 'text-ink'}`}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

function AccountMenu({ account }: { account: HeaderAccount }) {
  const isAdmin = account.role === 'admin';
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setReady(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const shortName = account.fullName.split(' ').slice(-2).join(' ');

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        disabled={!ready}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={isAdmin ? 'Tài khoản quản trị' : 'Tài khoản của tôi'}
        className="flex items-center gap-3 rounded-full pr-1 focus-visible:outline-2 focus-visible:outline-primary"
      >
        <span className="grid place-items-center size-9 rounded-full bg-[#EFF3D9]">
          <UserRound className="size-6 text-primary fill-primary" strokeWidth={1.5} />
        </span>
        <span className="hidden sm:block text-base font-semibold text-ink max-w-[160px] truncate">
          {shortName}
        </span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-[-40px] sm:right-auto sm:left-[-30px] top-[52px] w-[303px] rounded-[18px] bg-white shadow-[0_8px_24px_rgba(66,51,33,0.16)] p-3"
        >
          <span className="absolute -top-[7px] left-[56px] size-[14px] rotate-45 bg-white" aria-hidden />
          <div className="flex items-center gap-4 px-1.5 pt-0.5 pb-4">
            <span className="grid place-items-center size-[51px] rounded-full bg-[#ECE7DF] shrink-0">
              <UserRound className="size-[34px] text-[#BDB5AA] fill-[#BDB5AA]" strokeWidth={1} />
            </span>
            <span className="min-w-0">
              <span className="block text-base leading-[21px] font-semibold text-ink truncate">
                {account.fullName}
              </span>
              <span className="block text-sm leading-[18px] text-ink-secondary truncate">
                {account.email}
              </span>
            </span>
          </div>

          <Link
            href={isAdmin ? '/admin' : '/account/orders'}
            role="menuitem"
            className="flex items-center gap-4 h-11 px-[18px] rounded-[10px] bg-[#E9EEDB] text-primary hover:bg-[#DFE7CC]"
          >
            {isAdmin ? <LayoutDashboard className="size-[22px]" /> : <Package className="size-[22px]" strokeWidth={1.6} />}
            <span className="flex-1 text-base font-semibold">{isAdmin ? 'Trang quản trị' : 'Đơn hàng của tôi'}</span>
            <ArrowRight className="size-[18px]" />
          </Link>

          {!isAdmin && (
            <Link
              href="/account/profile"
              role="menuitem"
              className="mt-2 flex items-start gap-4 px-[18px] py-2 rounded-[10px] hover:bg-surface"
            >
              <UserRound className="size-[23px] mt-0.5 text-ink" strokeWidth={1.6} />
              <span className="flex-1">
                <span className="block text-base font-semibold text-ink">Thông tin tài khoản</span>
                <span className="block text-xs leading-4 italic text-muted">
                  Quản lý thông tin cá nhân, địa chỉ và mật khẩu
                </span>
              </span>
              <ChevronRight className="size-[18px] mt-1 text-ink" />
            </Link>
          )}

          <div className="mx-3 my-2 h-px bg-line" />

          {confirmLogout ? (
            <div className="px-[18px] py-2">
              <p className="text-sm text-ink">Bạn có chắc muốn đăng xuất?</p>
              <div className="mt-2 flex gap-2">
                <form action={logoutAction}>
                  <button
                    type="submit"
                    className="h-9 px-4 rounded-full bg-danger-dark text-white text-sm font-semibold hover:opacity-90"
                  >
                    Đăng xuất
                  </button>
                </form>
                <button
                  type="button"
                  onClick={() => setConfirmLogout(false)}
                  className="h-9 px-4 rounded-full border border-line text-sm font-medium hover:bg-surface"
                >
                  Ở lại
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              role="menuitem"
              onClick={() => setConfirmLogout(true)}
              className="w-full flex items-center gap-4 h-11 px-[18px] rounded-[10px] text-danger-dark hover:bg-danger-soft/50"
            >
              <LogOut className="size-[22px]" strokeWidth={1.6} />
              <span className="text-base font-semibold">Đăng xuất</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
