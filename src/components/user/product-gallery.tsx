'use client';

/**
 * Thư viện ảnh sản phẩm — Figma 435:3530 (ảnh chính 644×327, nút trước/sau, ảnh thu nhỏ).
 * Bấm mũi tên, bấm vào ảnh chính hoặc bấm ảnh nhỏ để đổi ảnh; rê chuột vào ảnh nhỏ thì hiện viền xanh lá.
 */

import { useState } from 'react';

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [index, setIndex] = useState(0);
  const total = images.length;
  const go = (step: number) => setIndex((current) => (current + step + total) % total);

  return (
    <div className="flex flex-col gap-1">
      <div
        className="relative h-[240px] sm:h-[327px] rounded-[20.6px] overflow-hidden bg-surface"
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') go(1);
          if (event.key === 'ArrowLeft') go(-1);
        }}
      >
        {total > 1 ? (
          <button
            type="button"
            onClick={() => go(1)}
            aria-label={`Ảnh ${index + 1} trên ${total} của ${name}. Bấm để xem ảnh tiếp theo`}
            className="block size-full cursor-pointer focus-visible:outline-none"
          >
            <img key={images[index]} src={images[index]} alt="" className="gallery-fade size-full object-cover" />
          </button>
        ) : (
          <img src={images[index]} alt={name} className="size-full object-cover" />
        )}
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
            className={`shrink-0 w-[142px] h-20 rounded-[11.4px] overflow-hidden border-[3px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-primary ${
              i === index ? 'border-primary-focus' : 'border-transparent opacity-90 hover:border-primary-focus hover:opacity-100'
            }`}
          >
            <img src={src} alt="" className="size-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}
