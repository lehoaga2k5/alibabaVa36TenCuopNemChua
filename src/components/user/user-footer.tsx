import Link from 'next/link';

export function UserFooter() {
  return (
    <footer className="bg-cream border-t border-secondary-soft/30 mt-16">
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-10 text-sm">
        <div>
          <div className="font-bold text-2xl text-primary">Nem Chua 36</div>
          <div className="text-xs uppercase tracking-widest text-secondary mt-1">
            Đặc sản Thanh Hóa
          </div>
          <p className="text-ink-secondary mt-3 leading-relaxed">
            Nem chua truyền thống lên men tự nhiên, giữ trọn hương vị đặc sản xứ Thanh. Giao hàng
            bảo quản lạnh toàn quốc.
          </p>
        </div>

        <div>
          <div className="font-semibold text-base text-ink mb-3">Liên hệ cửa hàng</div>
          <ul className="space-y-2 text-ink-secondary">
            <li>📍 LK19-15, KĐT Văn Khê, Q. Hà Đông, Hà Nội</li>
            <li>📞 0987 654 321</li>
            <li>✉️ lienhe@nemchua36.vn</li>
            <li>🕒 08:00 – 21:00 (Hằng ngày)</li>
          </ul>
        </div>

        <div>
          <div className="font-semibold text-base text-ink mb-3">Liên kết nhanh</div>
          <ul className="space-y-2 text-ink-secondary">
            <li>
              <Link href="/products" className="hover:text-primary">
                Tất cả sản phẩm
              </Link>
            </li>
            <li>
              <Link href="/combos" className="hover:text-primary">
                Combo quà biếu & gia đình
              </Link>
            </li>
            <li>
              <Link href="/account/orders" className="hover:text-primary">
                Tra cứu đơn hàng
              </Link>
            </li>
            <li>
              <Link href="/admin" className="text-primary font-medium hover:underline">
                → Khu vực Quản trị viên (Admin)
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="bg-primary text-white/90 text-xs py-3.5">
        <div className="max-w-7xl mx-auto px-6 flex flex-wrap items-center justify-between gap-2">
          <span>© 2026 Nem Chua 36. Tất cả quyền được bảo lưu.</span>
          <span>Miễn phí vận chuyển cho đơn từ 170.000₫</span>
        </div>
      </div>
    </footer>
  );
}
