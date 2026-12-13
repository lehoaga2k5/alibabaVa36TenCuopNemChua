/** Tùy chọn lọc/sắp xếp của trang Sản phẩm — dùng được cả ở server lẫn trình duyệt. */

export type CatalogGroup = 'all' | 'nem' | 'combo' | 'dac-san';
export type CatalogSort = 'default' | 'best';

/** Figma 336:1035: ô Sắp xếp chỉ có hai lựa chọn. */
export const CATALOG_SORTS: { value: CatalogSort; label: string }[] = [
  { value: 'default', label: 'Mặc định' },
  { value: 'best', label: 'Bán chạy nhất' },
];

export function parseCatalogGroup(value: unknown): CatalogGroup {
  return value === 'nem' || value === 'combo' || value === 'dac-san' ? value : 'all';
}

export function parseCatalogSort(value: unknown): CatalogSort {
  return CATALOG_SORTS.some((s) => s.value === value) ? (value as CatalogSort) : 'default';
}

/** Bỏ dấu tiếng Việt để tìm "nem chua" cũng ra "Nem chua", "nem chúa"... */
export function toSearchKey(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}
