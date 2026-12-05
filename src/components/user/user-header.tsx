import Link from 'next/link';
import { MessageCircle, ShoppingBag, User } from 'lucide-react';

export function UserHeader() {
  return (
    <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur border-b border-secondary-soft/30">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-primary text-white flex items-center justify-center font-bold text-lg shadow-sm">
            36
          </div>
          <div>
            <div className="font-bold text-xl text-primary leading-tight">Nem Chua 36</div>
            <div className="text-xs text-secondary">Hương vị xứ Thanh</div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-ink-secondary">
          <Link href="/" className="hover:text-primary transition-colors">
            Trang chủ
          </Link>
          <Link href="/products" className="hover:text-primary transition-colors">
            Sản phẩm
          </Link>
          <Link href="/combos" className="hover:text-primary transition-colors">
            Combo ưu đãi
          </Link>
          <Link href="/account/orders" className="hover:text-primary transition-colors">
            Đơn hàng của tôi
          </Link>
          <Link href="/contact" className="hover:text-primary transition-colors">
            Liên hệ
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/chat"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-primary-soft/50 text-primary hover:bg-primary-soft transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Chat tư vấn</span>
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium text-ink-secondary hover:bg-black/5 transition-colors"
          >
            <User className="w-4 h-4" />
            <span>Đăng nhập</span>
          </Link>
          <Link
            href="/checkout"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold bg-primary text-white hover:bg-primary-hover transition-colors"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Giỏ hàng</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
