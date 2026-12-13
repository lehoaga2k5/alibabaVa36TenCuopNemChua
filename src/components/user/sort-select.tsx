'use client';

/**
 * Ô "Sắp xếp" (Figma 328:1365) và danh sách thả xuống (Figma 336:1035):
 * nền trắng bo 16px, lựa chọn đang chọn nền xanh nhạt + dấu tích, chỉ có "Mặc định" và "Bán chạy nhất".
 * Dùng được bằng bàn phím: Enter/Space mở, mũi tên lên/xuống chọn, Esc đóng.
 */

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { CATALOG_SORTS, type CatalogSort } from './catalog-options';

export function SortSelect({ value }: { value: CatalogSort }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const label = CATALOG_SORTS.find((s) => s.value === value)?.label ?? 'Mặc định';

  // Bấm ra ngoài thì đóng danh sách.
  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  function choose(next: CatalogSort) {
    setOpen(false);
    if (next === value) return;
    const params = new URLSearchParams(searchParams.toString());
    if (next === 'default') params.delete('sort');
    else params.set('sort', next);
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  function openList() {
    setActive(Math.max(0, CATALOG_SORTS.findIndex((s) => s.value === value)));
    setOpen(true);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (!open) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        openList();
      }
      return;
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((i) => (i + step + CATALOG_SORTS.length) % CATALOG_SORTS.length);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      choose(CATALOG_SORTS[active].value);
    }
  }

  return (
    <div ref={rootRef} className="relative w-full sm:w-[248px]">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`Sắp xếp: ${label}`}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={handleKeyDown}
        className="flex w-full items-center justify-between gap-10 rounded-3xl border border-muted bg-white px-5 py-3 focus-visible:outline-2 focus-visible:outline-primary"
      >
        <span className="flex items-center gap-2 whitespace-nowrap">
          <span className="text-base leading-6 font-medium text-muted">Sắp xếp:</span>
          <span className="text-sm leading-5 font-semibold text-ink">{label}</span>
        </span>
        <img
          src="/images/user/icon-expand-more.svg"
          alt=""
          className={`size-6 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Cách sắp xếp"
          className="absolute right-0 top-[calc(100%+8px)] z-30 flex w-full flex-col gap-1 rounded-2xl bg-white p-2 drop-shadow-[0px_4px_21px_#00000014]"
        >
          {CATALOG_SORTS.map((option, index) => {
            const selected = option.value === value;
            return (
              <li
                key={option.value}
                role="option"
                aria-selected={selected}
                onMouseEnter={() => setActive(index)}
                onClick={() => choose(option.value)}
                className={`flex cursor-pointer items-center justify-between px-4 py-2 text-sm leading-5 whitespace-nowrap ${
                  selected
                    ? 'rounded-xl bg-[#BED5BF] font-semibold text-primary'
                    : `rounded-[4px] text-muted ${index === active ? 'bg-[#F3F6EC]' : ''}`
                }`}
              >
                {option.label}
                {selected && <img src="/images/user/icon-check-green.svg" alt="" className="size-4" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
