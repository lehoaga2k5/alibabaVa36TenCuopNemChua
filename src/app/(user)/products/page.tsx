/**
 * 👤 THÀNH VIÊN B — DANH SÁCH SẢN PHẨM
 * Figma Node: 263:36362
 * Link: https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=263-36362
 */

import type { Metadata } from 'next';
import { parseCatalogGroup, parseCatalogSort } from '@/components/user/catalog-options';
import { CatalogPage } from '@/components/user/catalog-page';

export const metadata: Metadata = { title: 'Sản phẩm — Nem Chua 36' };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim().slice(0, 80) ?? '';
}

export default async function UserProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  return (
    <CatalogPage
      basePath="/products"
      group={parseCatalogGroup(first(params.category))}
      query={first(params.q)}
      sort={parseCatalogSort(first(params.sort))}
    />
  );
}
