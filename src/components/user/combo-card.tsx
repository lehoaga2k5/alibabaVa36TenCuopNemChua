/** Thẻ combo — Figma Frame 2087328695 (236:5057), rộng 310px. Bấm vào thẻ mở trang chi tiết combo. */

import Link from 'next/link';
import type { ComboSummary } from '@/actions/user/catalog';
import { AddToCartIconButton } from './add-to-cart-button';
import { CARD_HOVER, CARD_LINK_COVER, discountPercent, formatPrice } from './format';

export function ComboCard({ combo, imageHeight = 106 }: { combo: ComboSummary; imageHeight?: number }) {
  const percent = discountPercent(combo.comboPrice, combo.originalPrice);

  return (
    <article className={`relative bg-white rounded-2xl p-4 flex flex-col ${CARD_HOVER}`}>
      <img
        src={combo.imageUrl}
        alt=""
        style={{ height: imageHeight }}
        className="w-full rounded-2xl object-cover bg-surface"
      />
      <div className="mt-3 flex items-end gap-[29px] flex-1">
        <div className="flex-1 min-w-0 flex flex-col gap-2">
          <h3 className="text-lg leading-6 font-semibold text-ink truncate">
            <Link
              href={`/combos/${combo.slug}`}
              className={`hover:text-primary focus-visible:outline-none ${CARD_LINK_COVER} focus-visible:after:outline-2 focus-visible:after:outline-primary`}
            >
              {combo.name}
            </Link>
          </h3>
          <p className="text-xs leading-4 text-ink-secondary line-clamp-1" title={combo.description}>
            {combo.itemsText || combo.description}
          </p>
          <div className="flex items-end gap-2">
            <div className="flex flex-col whitespace-nowrap">
              {percent > 0 && (
                <span className="text-xs leading-4 font-medium text-muted line-through">
                  {formatPrice(combo.originalPrice)}
                </span>
              )}
              <span className="text-xl leading-7 font-semibold text-[#A60302]">
                {formatPrice(combo.comboPrice)}
              </span>
            </div>
            {percent > 0 && (
              <span className="mb-[7px] rounded px-1 py-px bg-danger text-white text-xs leading-4">
                -{percent}%
              </span>
            )}
          </div>
        </div>
        <div className="relative z-10">
          <AddToCartIconButton kind="combo" id={combo.id} name={combo.name} disabled={!combo.available} />
        </div>
      </div>
    </article>
  );
}
