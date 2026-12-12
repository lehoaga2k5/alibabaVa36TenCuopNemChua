/**
 * Chi tiết combo. Figma cho thẻ combo bấm vào mở khung Chi tiết sản phẩm (432:2272),
 * nên trang này dùng lại bố cục đó: ảnh lớn + ảnh nhỏ, giá, số lượng, Thêm vào giỏ / Mua ngay,
 * rồi danh sách món trong combo (bấm từng món để xem chi tiết món đó).
 */

import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getActiveComboBySlug, getActiveCombos } from '@/actions/user/catalog';
import { ComboCard } from '@/components/user/combo-card';
import { CARD_HOVER, CONTAINER, discountPercent, formatPrice } from '@/components/user/format';
import { ProductBuyBox } from '@/components/user/product-buy-box';
import { ProductGallery } from '@/components/user/product-gallery';

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const combo = await getActiveComboBySlug((await params).slug);
  return { title: combo ? `${combo.name} — Nem Chua 36` : 'Không tìm thấy combo — Nem Chua 36' };
}

export default async function UserComboDetailPage({ params }: { params: Params }) {
  const combo = await getActiveComboBySlug((await params).slug);
  if (!combo) notFound();

  const others = (await getActiveCombos()).filter((c) => c.id !== combo.id).slice(0, 4);
  const percent = discountPercent(combo.comboPrice, combo.originalPrice);
  const images = [...new Set([combo.imageUrl, ...combo.parts.map((p) => p.imageUrl)].filter(Boolean))];
  const itemCount = combo.parts.reduce((sum, p) => sum + p.quantity, 0);

  return (
    <div className="relative pb-[157px]">
      <img
        src="/images/user/bamboo-corner.webp"
        alt=""
        aria-hidden
        className="hidden lg:block absolute right-0 -top-[15px] w-[202.5px] h-[178.6px] pointer-events-none"
      />

      <nav aria-label="Đường dẫn" className={`${CONTAINER} relative pt-4 text-sm leading-5 text-muted`}>
        <Link href="/combos" className="hover:text-primary">
          Combo ưu đãi
        </Link>
        <span aria-hidden> / </span>
        <span className="text-ink">{combo.name}</span>
      </nav>

      <section className={`${CONTAINER} relative pt-4 grid grid-cols-1 lg:grid-cols-2 gap-6`}>
        <ProductGallery images={images} name={combo.name} />

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2 lg:pr-[60px]">
            <h1 className="text-[30px] md:text-[35.5px] leading-[43.5px] font-bold text-primary">{combo.name}</h1>
            <p className="flex flex-wrap items-center gap-x-6 gap-y-1 pt-0.5 text-[17.6px] leading-[20.6px] text-[#5B605B]">
              <span>{itemCount} món: {combo.itemsCountText}</span>
              {combo.servingNote && (
                <span className="flex items-center gap-1.5">
                  <img src="/images/user/icon-box-24.svg" alt="" className="size-5" />
                  {combo.servingNote}
                </span>
              )}
            </p>
          </div>

          <p className="flex flex-wrap items-start gap-1 pt-[11px]">
            <span className="text-[30.2px] leading-[41.2px] font-bold text-danger-dark">{formatPrice(combo.comboPrice)}</span>
            {percent > 0 && (
              <>
                <span className="pl-1 pt-[9px] text-[16.9px] leading-[20.6px] text-[#73736C] line-through">
                  {formatPrice(combo.originalPrice)}
                </span>
                <span className="ml-2 mt-[9px] grid h-8 w-[68.7px] place-items-center rounded-[11.4px] bg-[#FDE3DC] text-base font-bold text-danger-dark">
                  -{percent}%
                </span>
              </>
            )}
          </p>

          <ProductBuyBox kind="combo" itemId={combo.id} name={combo.name} maxQuantity={combo.maxQuantity} />
        </div>
      </section>

      <section className={`${CONTAINER} pt-[50px]`}>
        <div className="rounded-[25.3px] bg-[#FDFBF8] px-6 py-[22.5px]">
          <h2 className="text-[26px] md:text-[31px] leading-[38px] font-bold text-primary">Combo gồm</h2>
          <ul className="mt-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {combo.parts.map((part) => {
              const body = (
                <>
                  <img src={part.imageUrl} alt="" className="h-[96px] w-[120px] shrink-0 rounded-xl object-cover bg-surface" />
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className="truncate text-lg leading-6 font-semibold text-ink group-hover:text-primary">{part.name}</span>
                    {part.weightSpec && <span className="text-sm leading-5 text-muted">{part.weightSpec}</span>}
                    <span className="text-base leading-6 text-ink-secondary">
                      Số lượng: <b className="font-semibold text-ink">x{part.quantity}</b>
                      <span className="text-muted"> · {formatPrice(part.price)}/món</span>
                    </span>
                  </span>
                </>
              );
              return (
                <li key={part.productId}>
                  {part.active ? (
                    <Link
                      href={`/products/${part.slug}`}
                      className={`group flex items-center gap-4 rounded-2xl bg-white p-3 focus-visible:outline-2 focus-visible:outline-primary ${CARD_HOVER}`}
                    >
                      {body}
                    </Link>
                  ) : (
                    <div className="flex items-center gap-4 rounded-2xl bg-white p-3 opacity-70">{body}</div>
                  )}
                </li>
              );
            })}
          </ul>
          {combo.description && (
            <>
              <h2 className="mt-8 text-[24px] md:text-[26.7px] leading-[32.3px] font-bold text-primary">Mô tả combo</h2>
              <p className="pt-3 max-w-[900px] text-lg md:text-[20.4px] leading-[31px] text-ink whitespace-pre-line">
                {combo.description}
              </p>
            </>
          )}
        </div>
      </section>

      {others.length > 0 && (
        <section className={`${CONTAINER} pt-10`}>
          <h2 className="text-2xl leading-8 font-semibold text-ink">Combo khác</h2>
          <p className="mt-1 text-sm leading-5 text-muted">Thêm lựa chọn tiết kiệm cho gia đình và làm quà</p>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {others.map((item) => (
              <ComboCard key={item.id} combo={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
