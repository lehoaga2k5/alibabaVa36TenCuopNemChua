/**
 * 👤 THÀNH VIÊN B — MÀN HÌNH TRANG CHỦ KHÁCH HÀNG
 * Figma Node ID: 140:37 (TRANG CHỦ_GUEST)
 * Link: https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=140-37
 */

import Link from 'next/link';
import { db, combos, products } from '@/db';
import { formatVND } from '@/lib/format';
import { eq } from 'drizzle-orm';
import { ArrowRight, ShoppingCart, Star } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function UserHomePage() {
  const activeProducts = await db.select().from(products).where(eq(products.status, 'active'));
  const bestSellers = activeProducts.filter((p) => p.isBestSeller).slice(0, 4);
  const specialties = activeProducts.filter((p) => p.isSpecialty).slice(0, 4);
  const comboList = await db.select().from(combos).where(eq(combos.status, 'active'));

  return (
    <div>
      {/* Khối 1: Hero Banner */}
      <section className="bg-gradient-to-br from-[#F4EBDC] via-cream to-[#E7F0E6] border-b border-secondary-soft/30">
        <div className="max-w-7xl mx-auto px-6 py-16 md:py-20 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <span className="inline-block px-3.5 py-1 rounded-full text-xs font-semibold bg-secondary-soft/40 text-secondary mb-4">
              🌿 Đặc sản Thanh Hóa chính gốc
            </span>
            <h1 className="text-4xl md:text-5xl font-bold text-primary leading-tight">
              Nem Chua 36
              <span className="block text-2xl md:text-3xl font-medium text-secondary mt-2">
                Hương vị xứ Thanh truyền thống
              </span>
            </h1>
            <p className="text-ink-secondary mt-4 max-w-lg leading-relaxed">
              Nem chua lên men tự nhiên gói lá chuối tươi, giòn dai chuẩn vị quê nhà. Đặt trực tuyến
              dễ dàng — miễn phí giao hàng từ 170.000₫.
            </p>
            <div className="flex flex-wrap gap-3 mt-7">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-white font-semibold hover:bg-primary-hover transition-colors"
              >
                <span>Mua ngay</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/combos"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-primary text-primary font-semibold hover:bg-primary-soft/30 transition-colors"
              >
                Khám phá Combo quà biếu
              </Link>
            </div>
          </div>

          <div className="rounded-3xl overflow-hidden shadow-lg border border-white/80 bg-white">
            <img
              src="https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1000&q=80"
              alt="Nem Chua 36 xứ Thanh"
              className="w-full h-72 md:h-80 object-cover"
            />
          </div>
        </div>
      </section>

      {/* Khối 2: Sản phẩm bán chạy */}
      <section className="max-w-7xl mx-auto px-6 py-14">
        <div className="text-center max-w-xl mx-auto mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-ink">Sản phẩm bán chạy</h2>
          <p className="text-sm text-muted mt-1.5">
            Những món nem chua được khách hàng yêu thích nhất (Đọc trực tiếp từ SQLite)
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellers.map((item) => (
            <Link
              key={item.id}
              href={`/products/${item.slug}`}
              className="group bg-white rounded-2xl overflow-hidden border border-line/60 shadow-xs hover:shadow-md transition-all flex flex-col"
            >
              <div className="h-48 overflow-hidden bg-surface">
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-semibold text-base text-ink group-hover:text-primary">
                    {item.name}
                  </h3>
                  <div className="flex items-center gap-1 text-xs text-muted mt-1">
                    <Star className="w-3.5 h-3.5 fill-warning text-warning" />
                    <span className="font-medium text-ink">{item.ratingAvg}</span>
                    <span>· Đã bán {item.soldCount}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-4">
                  <div>
                    <span className="font-bold text-danger-dark text-lg">
                      {formatVND(item.price)}
                    </span>
                    {item.originalPrice && (
                      <span className="text-xs text-muted line-through ml-2">
                        {formatVND(item.originalPrice)}
                      </span>
                    )}
                  </div>
                  <span className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center">
                    <ShoppingCart className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Khối 3: Combo ưu đãi */}
      <section className="max-w-7xl mx-auto px-6 py-6">
        <div className="bg-[#6D4C2E] text-white rounded-3xl p-8 grid lg:grid-cols-4 gap-6 items-center">
          <div>
            <span className="text-xs uppercase tracking-widest text-secondary-soft">
              Tiết kiệm hơn
            </span>
            <h2 className="text-3xl font-bold mt-1">Combo Ưu Đãi</h2>
            <p className="text-sm text-white/80 mt-2">
              Nhập mã <strong className="text-secondary-soft">NC36NEW</strong> giảm ngay 10% cho đơn
              đầu tiên.
            </p>
            <Link
              href="/combos"
              className="inline-flex items-center gap-2 mt-5 px-5 py-2.5 rounded-full bg-white text-secondary font-semibold text-sm"
            >
              <span>Xem tất cả combo</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {comboList.map((cb) => (
            <div key={cb.id} className="bg-white text-ink rounded-2xl p-4">
              <img
                src={cb.imageUrl}
                alt={cb.name}
                className="w-full h-32 object-cover rounded-xl mb-3"
              />
              <div className="font-semibold text-base">{cb.name}</div>
              <div className="text-xs text-muted line-clamp-1 mt-0.5">{cb.description}</div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-bold text-danger-dark text-lg">
                  {formatVND(cb.comboPrice)}
                </span>
                <span className="text-xs text-muted line-through">
                  {formatVND(cb.originalPrice)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Khối 4: Tinh hoa đặc sản xứ Thanh */}
      <section className="max-w-7xl mx-auto px-6 py-14">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-ink">Tinh hoa đặc sản xứ Thanh</h2>
            <p className="text-sm text-muted mt-1">
              Mang đậm hương vị truyền thống, tiện bảo quản và làm quà biếu ý nghĩa
            </p>
          </div>
          <Link href="/products" className="text-sm font-semibold text-primary hover:underline">
            Khám phá đặc sản →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {specialties.map((item) => (
            <Link
              key={item.id}
              href={`/products/${item.slug}`}
              className="bg-white rounded-2xl overflow-hidden border border-line/60 p-4 hover:shadow-md transition-shadow"
            >
              <img
                src={item.imageUrl}
                alt={item.name}
                className="w-full h-40 object-cover rounded-xl mb-3"
              />
              <h3 className="font-semibold text-ink">{item.name}</h3>
              <p className="text-xs text-muted mt-0.5">{item.weightSpec}</p>
              <div className="mt-3 font-bold text-danger-dark">{formatVND(item.price)}</div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
