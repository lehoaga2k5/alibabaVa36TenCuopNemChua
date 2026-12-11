/**
 * Trang Sản phẩm — Figma 263:36362; trang Combo — Figma 658:5400 (cùng bố cục, chỉ hiện khối Combo).
 * Lọc theo nhóm, tìm theo tên (không phân biệt dấu) và sắp xếp đều chạy ở server qua tham số URL.
 */

import Link from 'next/link';
import type { ReactNode } from 'react';
import {
  getActiveCombos,
  getActiveProducts,
  isNemProduct,
  sortCombos,
  sortProducts,
} from '@/actions/user/catalog';
import { ComboMiniCard, FeaturedComboCard, FeaturedProductCard, SpecialtyRowCard } from './catalog-cards';
import { toSearchKey, type CatalogGroup, type CatalogSort } from './catalog-options';
import { CONTAINER } from './format';
import { ProductCard } from './product-card';
import { SortSelect } from './sort-select';
import { beVietnamBoldItalic } from './user-fonts';

const GROUP_LINKS: { group: CatalogGroup; label: string; href: string }[] = [
  { group: 'all', label: 'Tất cả', href: '/products' },
  { group: 'nem', label: 'Nem & món từ nem', href: '/products?category=nem' },
  { group: 'combo', label: 'Combo ưu đãi', href: '/combos' },
  { group: 'dac-san', label: 'Đặc sản Thanh Hóa', href: '/products?category=dac-san' },
];

function withQuery(href: string, query: string, sort: CatalogSort): string {
  const url = new URL(href, 'http://local');
  if (query) url.searchParams.set('q', query);
  if (sort !== 'default') url.searchParams.set('sort', sort);
  return `${url.pathname}${url.search}`;
}

function Section({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-6">
      <div>
        <h2 className="text-[28px] md:text-4xl leading-[44px] font-bold text-ink">{title}</h2>
        <p className="text-base leading-6 text-ink-secondary">{subtitle}</p>
      </div>
      {children}
    </section>
  );
}

export async function CatalogPage({
  group,
  query,
  sort,
  basePath,
}: {
  group: CatalogGroup;
  query: string;
  sort: CatalogSort;
  basePath: '/products' | '/combos';
}) {
  const [allProducts, allCombos] = await Promise.all([getActiveProducts(), getActiveCombos()]);
  const searchKey = toSearchKey(query);
  const matches = (text: string) => !searchKey || toSearchKey(text).includes(searchKey);

  const products = sortProducts(allProducts.filter((p) => matches(p.name)), sort);
  const nemProducts = group === 'all' || group === 'nem' ? products.filter(isNemProduct) : [];
  const specialties = group === 'all' || group === 'dac-san' ? products.filter((p) => !isNemProduct(p)) : [];
  const combos =
    group === 'all' || group === 'combo'
      ? sortCombos(allCombos.filter((c) => matches(`${c.name} ${c.itemsText}`)), sort)
      : [];
  const isEmpty = nemProducts.length + specialties.length + combos.length === 0;

  const [featuredNem, ...otherNem] = nemProducts;
  const [featuredCombo, ...otherCombos] = combos;

  return (
    <div className="relative pb-[157px]">
      <img
        src="/images/user/products-hero.webp"
        alt=""
        className="absolute inset-x-0 top-0 w-full h-[480px] object-cover object-right pointer-events-none"
        aria-hidden
      />

      <div className={`${CONTAINER} relative pt-10 md:pt-[81px]`}>
        <div className="xl:pl-[84px] max-w-[796px] flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <h1
              className={`${beVietnamBoldItalic.className} text-[34px] md:text-5xl leading-[44px] md:leading-[56px] text-primary`}
            >
              Khám phá đặc sản <span className="text-danger-dark">xứ Thanh</span>
            </h1>
            <p className="text-lg leading-6 font-semibold text-ink-secondary">
              Nem chua, đặc sản truyền thống và những món quà đậm đà hương vị Thanh Hóa
            </p>
          </div>

          <form
            action={basePath}
            role="search"
            className="w-full max-w-[647px] h-14 flex items-center rounded-3xl border-2 border-[#BFBFBF] bg-white pl-6 pr-0.5 focus-within:border-primary"
          >
            {basePath === '/products' && group !== 'all' && <input type="hidden" name="category" value={group} />}
            {sort !== 'default' && <input type="hidden" name="sort" value={sort} />}
            <label htmlFor="catalog-search" className="sr-only">
              Tìm món
            </label>
            <input
              id="catalog-search"
              name="q"
              type="search"
              defaultValue={query}
              maxLength={80}
              placeholder="Tìm món bạn yêu thích..."
              className="flex-1 min-w-0 h-full bg-transparent text-base leading-6 text-ink-secondary placeholder:text-ink-secondary outline-none"
            />
            <button type="submit" aria-label="Tìm kiếm" className="shrink-0 rounded-3xl focus-visible:outline-2 focus-visible:outline-primary">
              <img src="/images/user/icon-search-button.svg" alt="" className="w-[58px] h-12" />
            </button>
          </form>
        </div>

        <div className="mt-6 flex flex-col-reverse lg:flex-row lg:items-center justify-between gap-4">
          <nav aria-label="Nhóm sản phẩm" className="flex gap-4 overflow-x-auto pb-1 lg:pb-0">
            {GROUP_LINKS.map((item) => {
              const active = item.group === group;
              return (
                <Link
                  key={item.group}
                  href={withQuery(item.href, query, sort)}
                  aria-current={active ? 'page' : undefined}
                  className={`shrink-0 whitespace-nowrap rounded-3xl px-8 py-3 text-base leading-6 font-medium border ${
                    active
                      ? 'bg-primary border-primary text-white'
                      : 'bg-white border-primary text-primary hover:bg-primary/5'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <SortSelect value={sort} />
        </div>

        {query && (
          <p className="mt-6 text-base text-ink-secondary" role="status">
            Kết quả tìm kiếm cho “<strong className="text-ink">{query}</strong>”
            {' '}
            <Link href={withQuery(GROUP_LINKS.find((g) => g.group === group)?.href ?? basePath, '', sort)} className="text-primary font-medium hover:underline">
              Xóa tìm kiếm
            </Link>
          </p>
        )}

        <div className="mt-8 flex flex-col gap-8">
          {isEmpty && (
            <div className="rounded-2xl bg-white px-6 py-12 text-center">
              <p className="text-lg font-semibold text-ink">Chưa tìm thấy món phù hợp.</p>
              <p className="mt-1 text-base text-ink-secondary">
                Thử từ khóa khác như “nem chua”, “combo” hoặc “chả tôm”.
              </p>
              <Link
                href={basePath}
                className="inline-flex mt-5 h-12 items-center rounded-3xl bg-primary px-8 text-base font-semibold text-white hover:bg-primary-hover"
              >
                Xem tất cả món
              </Link>
            </div>
          )}

          {featuredNem && (
            <Section title="Nem & Món từ nem" subtitle="Các loại nem chua đặc trưng và món ngon được chế biến từ nem">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <FeaturedProductCard product={featuredNem} />
                {otherNem.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 content-start">
                    {otherNem.slice(0, 4).map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                )}
              </div>
              {otherNem.length > 4 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {otherNem.slice(4).map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </Section>
          )}

          {featuredCombo && (
            <Section
              title="Combo ưu đãi"
              subtitle="Các set combo tiện lợi, tiết kiệm - phù hợp cho gia đình, biếu tặng và các dịp đặc biệt"
            >
              <div className="flex flex-col lg:flex-row gap-6">
                <FeaturedComboCard combo={featuredCombo} />
                {otherCombos.length > 0 && (
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-6 content-start">
                    {otherCombos.map((combo) => (
                      <ComboMiniCard key={combo.id} combo={combo} />
                    ))}
                  </div>
                )}
              </div>
            </Section>
          )}

          {specialties.length > 0 && (
            <Section
              title="Đặc sản Thanh Hóa"
              subtitle="Tinh hoa ẩm thực xứ Thanh - những món đặc sản trứ danh, đậm đà hương vị quê hương"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-4">
                {specialties.map((product) => (
                  <SpecialtyRowCard key={product.id} product={product} />
                ))}
              </div>
            </Section>
          )}
        </div>
      </div>
    </div>
  );
}
