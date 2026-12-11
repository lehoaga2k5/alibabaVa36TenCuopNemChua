'use client';

/** Thư viện ảnh sản phẩm — Figma 435:3530 (ảnh chính 644×327, nút trước/sau, ảnh thu nhỏ). */

import { useState } from 'react';

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [index, setIndex] = useState(0);
  const total = images.length;
  const go = (step: number) => setIndex((current) => (current + step + total) % total);

  return (
    <div className="flex flex-col gap-1">
      <div className="relative h-[240px] sm:h-[327px] rounded-[20.6px] overflow-hidden bg-surface">
        <img src={images[index]} alt={`${name} – ảnh ${index + 1}`} className="size-full object-cover" />
        {total > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Ảnh trước"
              className="absolute left-1 top-1/2 -translate-y-1/2 size-12 rounded-full focus-visible:outline-2 focus-visible:outline-primary"
            >
              <img src="/images/user/icon-gallery-prev.svg" alt="" className="size-12" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Ảnh sau"
              className="absolute right-1 top-1/2 -translate-y-1/2 size-12 rounded-full focus-visible:outline-2 focus-visible:outline-primary"
            >
              <img src="/images/user/icon-gallery-prev.svg" alt="" className="size-12 rotate-180" />
            </button>
          </>
        )}
      </div>
      <div className="pt-1 flex gap-1 overflow-x-auto">
        {images.map((src, i) => (
          <button
            key={src}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Xem ảnh ${i + 1}`}
            aria-current={i === index ? 'true' : undefined}
            className={`shrink-0 w-[142px] h-20 rounded-[11.4px] overflow-hidden focus-visible:outline-2 focus-visible:outline-primary ${
              i === index ? 'border-[3px] border-primary-focus' : 'border-[3px] border-transparent'
            }`}
          >
            <img src={src} alt="" className="size-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}
