/**
 * 👤 THÀNH VIÊN B — TRANG COMBO ƯU ĐÃI
 * Figma Node: 658:5400 (cùng bố cục trang Sản phẩm, chỉ hiện khối Combo)
 * Link: https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=658-5400
 */

import type { Metadata } from 'next';
import { parseCatalogSort } from '@/components/user/catalog-options';
import { CatalogPage } from '@/components/user/catalog-page';

export const metadata: Metadata = { title: 'Combo ưu đãi — Nem Chua 36' };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim().slice(0, 80) ?? '';
}

export default async function UserCombosPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  return (
    <CatalogPage
      basePath="/combos"
      group="combo"
      query={first(params.q)}
      sort={parseCatalogSort(first(params.sort))}
    />
  );
}
