import { eq } from 'drizzle-orm';
import { db, siteConfigs } from '@/db';
import { DEFAULT_SHIPPING_FEE, FREE_SHIPPING_THRESHOLD } from '@/lib/format';

/**
 * Storefront chỉ ĐỌC cấu hình mà ADMIN lưu trong bảng `site_configs`:
 * - `cms_home_blocks`: 6 khối nội dung Trang chủ
 * - `store_settings`: thông tin cửa hàng, phí giao hàng, ngưỡng miễn phí vận chuyển
 * Cấu trúc và giá trị mặc định giống `src/actions/admin/site-config.ts` (nhánh feat/admin).
 */

export interface HomeBlocks {
  banner: {
    enabled: boolean;
    badge: string;
    title: string;
    subtitle: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
  };
  bestSellers: { enabled: boolean; title: string; subtitle: string };
  combos: { enabled: boolean; title: string; voucherHighlight: string; voucherText: string };
  specialties: { enabled: boolean; title: string; subtitle: string };
  testimonials: { enabled: boolean; title: string; subtitle: string };
  footer: { enabled: boolean; address: string; phone: string; email: string; hours: string };
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  phone: string;
  address: string;
  freeShippingThreshold: number;
  defaultShippingFee: number;
  codEnabled: boolean;
}

const DEFAULT_HOME_BLOCKS: HomeBlocks = {
  banner: {
    enabled: true,
    badge: 'Đặc sản Thanh Hóa',
    title: 'Nem Chua 36',
    subtitle: 'Hương vị xứ Thanh',
    description: 'Nem chua truyền thống, lên men tự nhiên, đậm đà hương vị quê nhà.',
    primaryCta: 'Mua ngay',
    secondaryCta: 'Khám phá sản phẩm',
  },
  bestSellers: {
    enabled: true,
    title: 'Sản phẩm bán chạy',
    subtitle: 'Những món nem chua được khách hàng yêu thích nhất',
  },
  combos: {
    enabled: true,
    title: 'Combo Ưu Đãi',
    voucherHighlight: 'NC36NEW',
    voucherText: 'Giảm 10% cho đơn hàng đầu tiên',
  },
  specialties: {
    enabled: true,
    title: 'Tinh hoa đặc sản xứ Thanh',
    subtitle: 'Mang đậm hương vị truyền thống, tiện bảo quản, dễ dàng thưởng thức và làm quà biếu ý nghĩa',
  },
  testimonials: {
    enabled: true,
    title: 'Khách hàng nói gì về Nem Chua 36?',
    subtitle: 'Sự hài lòng của bạn là động lực để chúng tôi luôn giữ trọn hương vị Thanh Hóa',
  },
  footer: {
    enabled: true,
    address: 'LK19-15, KĐT Văn Khê, P. La Khê, Q. Hà Đông, Hà Nội',
    phone: '0987 654 321',
    email: 'lienhe@nemchua36.vn',
    hours: '08:00 – 21:00 (Hằng ngày)',
  },
};

const DEFAULT_STORE_SETTINGS: StoreSettings = {
  storeName: 'Nem Chua 36',
  tagline: 'Hương vị xứ Thanh',
  phone: '0987 654 321',
  address: 'Số 36 Đường Lê Lợi, TP. Thanh Hóa',
  freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
  defaultShippingFee: DEFAULT_SHIPPING_FEE,
  codEnabled: true,
};

async function readConfig(key: string): Promise<Record<string, unknown> | null> {
  const [row] = await db.select().from(siteConfigs).where(eq(siteConfigs.key, key)).limit(1);
  if (!row) return null;
  try {
    const parsed: unknown = JSON.parse(row.valueJson);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function mergeBlock<T extends object>(fallback: T, value: unknown): T {
  return value && typeof value === 'object' ? { ...fallback, ...(value as Partial<T>) } : fallback;
}

export async function getHomeBlocks(): Promise<HomeBlocks> {
  const saved = await readConfig('cms_home_blocks');
  if (!saved) return DEFAULT_HOME_BLOCKS;
  return {
    banner: mergeBlock(DEFAULT_HOME_BLOCKS.banner, saved.banner),
    bestSellers: mergeBlock(DEFAULT_HOME_BLOCKS.bestSellers, saved.bestSellers),
    combos: mergeBlock(DEFAULT_HOME_BLOCKS.combos, saved.combos),
    specialties: mergeBlock(DEFAULT_HOME_BLOCKS.specialties, saved.specialties),
    testimonials: mergeBlock(DEFAULT_HOME_BLOCKS.testimonials, saved.testimonials),
    footer: mergeBlock(DEFAULT_HOME_BLOCKS.footer, saved.footer),
  };
}

export async function getStoreSettings(): Promise<StoreSettings> {
  const saved = await readConfig('store_settings');
  const merged = mergeBlock(DEFAULT_STORE_SETTINGS, saved);
  const isMoney = (n: unknown): n is number => Number.isSafeInteger(n) && (n as number) >= 0;
  return {
    ...merged,
    freeShippingThreshold: isMoney(merged.freeShippingThreshold)
      ? merged.freeShippingThreshold
      : FREE_SHIPPING_THRESHOLD,
    defaultShippingFee: isMoney(merged.defaultShippingFee)
      ? merged.defaultShippingFee
      : DEFAULT_SHIPPING_FEE,
  };
}

/** BR07: phí giao mặc định, miễn phí khi tạm tính đạt ngưỡng (ngưỡng & phí do ADMIN cấu hình). */
export function calcShippingFee(subtotal: number, settings: StoreSettings): number {
  if (subtotal <= 0) return 0;
  return subtotal >= settings.freeShippingThreshold ? 0 : settings.defaultShippingFee;
}
