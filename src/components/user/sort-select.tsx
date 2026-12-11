'use client';

/** Ô "Sắp xếp" (Figma 328:1365): dùng thẻ select gốc của trình duyệt để dễ thao tác bằng bàn phím. */

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { CATALOG_SORTS, type CatalogSort } from './catalog-options';

export function SortSelect({ value }: { value: CatalogSort }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const label = CATALOG_SORTS.find((s) => s.value === value)?.label ?? 'Mặc định';

  function handleChange(next: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (next === 'default') params.delete('sort');
    else params.set('sort', next);
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return (
    <label className="relative flex w-full sm:w-[248px] items-center justify-between gap-10 rounded-3xl border border-muted bg-white px-5 py-3 focus-within:outline-2 focus-within:outline-primary">
      <span className="flex items-center gap-2 whitespace-nowrap">
        <span className="text-base leading-6 font-medium text-muted">Sắp xếp:</span>
        <span className="text-sm leading-5 font-semibold text-ink">{label}</span>
      </span>
      <img src="/images/user/icon-expand-more.svg" alt="" className="size-6" />
      <select
        aria-label="Sắp xếp sản phẩm"
        value={value}
        onChange={(event) => handleChange(event.target.value)}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
      >
        {CATALOG_SORTS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
