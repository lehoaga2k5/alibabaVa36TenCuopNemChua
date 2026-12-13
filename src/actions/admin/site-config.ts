'use server';

import { revalidatePath } from 'next/cache';
import { eq } from 'drizzle-orm';
import { db, siteConfigs } from '@/db';
import { getSession } from '@/lib/auth';

export interface CmsHomeBlocks {
  banner: {
    enabled: boolean;
    badge: string;
    title: string;
    subtitle: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
  };
  bestSellers: {
    enabled: boolean;
    title: string;
    subtitle: string;
  };
  combos: {
    enabled: boolean;
    title: string;
    voucherHighlight: string;
    voucherText: string;
  };
  specialties: {
    enabled: boolean;
    title: string;
    subtitle: string;
  };
  testimonials: {
    enabled: boolean;
    title: string;
    subtitle: string;
  };
  footer: {
    enabled: boolean;
    address: string;
    phone: string;
    email: string;
    hours: string;
  };
}

export interface StoreSettingsData {
  storeName: string;
  tagline: string;
  phone: string;
  address: string;
  logoUrl: string;
  freeShippingThreshold: number;
  defaultShippingFee: number;
  codEnabled: boolean;
  manualShippingEnabled: boolean;
  notifications: {
    newOrder: boolean;
    pendingReminder: boolean;
    lowStock: boolean;
    weeklyReport: boolean;
  };
}

const DEFAULT_CMS_HOME_BLOCKS: CmsHomeBlocks = {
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
    subtitle: 'Mang đậm hương vị truyền thống, tiện bảo quản và làm quà biếu ý nghĩa',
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

const DEFAULT_STORE_SETTINGS: StoreSettingsData = {
  storeName: 'Nem Chua 36',
  tagline: 'Hương vị xứ Thanh',
  phone: '0987 654 321',
  address: 'Số 36 Đường Lê Lợi, TP. Thanh Hóa',
  logoUrl: '/images/logo-nemchua36.png',
  freeShippingThreshold: 170000,
  defaultShippingFee: 30000,
  codEnabled: true,
  manualShippingEnabled: true,
  notifications: {
    newOrder: true,
    pendingReminder: true,
    lowStock: true,
    weeklyReport: false,
  },
};

export interface ConfigActionResult {
  ok: boolean;
  message: string;
}

async function assertAdminSession(): Promise<void> {
  const session = await getSession();
  if (!session || session.role !== 'admin') {
    throw new Error('UNAUTHORIZED_ADMIN');
  }
}

function readStr(form: FormData, key: string, fallback: string, maxLen = 300): string {
  const raw = form.get(key);
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  return trimmed ? trimmed.slice(0, maxLen) : fallback;
}

function readBool(form: FormData, key: string): boolean {
  return form.get(key) === 'on' || form.get(key) === 'true';
}

export async function getCmsHomeBlocks(): Promise<CmsHomeBlocks> {
  const [row] = await db
    .select()
    .from(siteConfigs)
    .where(eq(siteConfigs.key, 'cms_home_blocks'))
    .limit(1);

  if (!row) return DEFAULT_CMS_HOME_BLOCKS;
  try {
    const parsed = JSON.parse(row.valueJson) as Partial<CmsHomeBlocks>;
    return {
      banner: { ...DEFAULT_CMS_HOME_BLOCKS.banner, ...parsed.banner },
      bestSellers: { ...DEFAULT_CMS_HOME_BLOCKS.bestSellers, ...parsed.bestSellers },
      combos: { ...DEFAULT_CMS_HOME_BLOCKS.combos, ...parsed.combos },
      specialties: { ...DEFAULT_CMS_HOME_BLOCKS.specialties, ...parsed.specialties },
      testimonials: { ...DEFAULT_CMS_HOME_BLOCKS.testimonials, ...parsed.testimonials },
      footer: { ...DEFAULT_CMS_HOME_BLOCKS.footer, ...parsed.footer },
    };
  } catch {
    return DEFAULT_CMS_HOME_BLOCKS;
  }
}

export async function saveCmsHomeBlocksAction(
  _prev: ConfigActionResult | null,
  form: FormData
): Promise<ConfigActionResult> {
  try {
    await assertAdminSession();
    const current = await getCmsHomeBlocks();

    const nextConfig: CmsHomeBlocks = {
      banner: {
        enabled: readBool(form, 'banner_enabled'),
        badge: readStr(form, 'banner_badge', current.banner.badge, 80),
        title: readStr(form, 'banner_title', current.banner.title, 120),
        subtitle: readStr(form, 'banner_subtitle', current.banner.subtitle, 140),
        description: readStr(form, 'banner_description', current.banner.description, 300),
        primaryCta: readStr(form, 'banner_primaryCta', current.banner.primaryCta, 60),
        secondaryCta: readStr(form, 'banner_secondaryCta', current.banner.secondaryCta, 60),
      },
      bestSellers: {
        enabled: readBool(form, 'bestSellers_enabled'),
        title: readStr(form, 'bestSellers_title', current.bestSellers.title, 120),
        subtitle: readStr(form, 'bestSellers_subtitle', current.bestSellers.subtitle, 240),
      },
      combos: {
        enabled: readBool(form, 'combos_enabled'),
        title: readStr(form, 'combos_title', current.combos.title, 120),
        voucherHighlight: readStr(
          form,
          'combos_voucherHighlight',
          current.combos.voucherHighlight,
          40
        ).toUpperCase(),
        voucherText: readStr(form, 'combos_voucherText', current.combos.voucherText, 180),
      },
      specialties: {
        enabled: readBool(form, 'specialties_enabled'),
        title: readStr(form, 'specialties_title', current.specialties.title, 120),
        subtitle: readStr(form, 'specialties_subtitle', current.specialties.subtitle, 240),
      },
      testimonials: {
        enabled: readBool(form, 'testimonials_enabled'),
        title: readStr(form, 'testimonials_title', current.testimonials.title, 120),
        subtitle: readStr(form, 'testimonials_subtitle', current.testimonials.subtitle, 240),
      },
      footer: {
        enabled: readBool(form, 'footer_enabled'),
        address: readStr(form, 'footer_address', current.footer.address, 240),
        phone: readStr(form, 'footer_phone', current.footer.phone, 40),
        email: readStr(form, 'footer_email', current.footer.email, 120),
        hours: readStr(form, 'footer_hours', current.footer.hours, 120),
      },
    };

    const nowIso = new Date().toISOString();
    await db
      .insert(siteConfigs)
      .values({
        key: 'cms_home_blocks',
        valueJson: JSON.stringify(nextConfig),
        updatedAt: nowIso,
      })
      .onConflictDoUpdate({
        target: siteConfigs.key,
        set: {
          valueJson: JSON.stringify(nextConfig),
          updatedAt: nowIso,
        },
      });

    revalidatePath('/admin/website');
    revalidatePath('/');
    revalidatePath('/contact');

    return { ok: true, message: 'Đã lưu cấu hình 6 khối nội dung Trang chủ (CMS).' };
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHORIZED_ADMIN') {
      return { ok: false, message: 'Bạn không có quyền quản trị.' };
    }
    return { ok: false, message: 'Lỗi khi lưu cấu hình website.' };
  }
}

export async function getStoreSettings(): Promise<StoreSettingsData> {
  const [row] = await db
    .select()
    .from(siteConfigs)
    .where(eq(siteConfigs.key, 'store_settings'))
    .limit(1);

  if (!row) return DEFAULT_STORE_SETTINGS;
  try {
    const parsed = JSON.parse(row.valueJson) as Partial<StoreSettingsData>;
    return {
      ...DEFAULT_STORE_SETTINGS,
      ...parsed,
      notifications: {
        ...DEFAULT_STORE_SETTINGS.notifications,
        ...parsed.notifications,
      },
    };
  } catch {
    return DEFAULT_STORE_SETTINGS;
  }
}

export async function saveStoreSettingsAction(
  _prev: ConfigActionResult | null,
  form: FormData
): Promise<ConfigActionResult> {
  try {
    await assertAdminSession();
    const current = await getStoreSettings();

    const rawShippingFee = Number(form.get('defaultShippingFee'));
    const rawFreeThreshold = Number(form.get('freeShippingThreshold'));

    if (!Number.isSafeInteger(rawShippingFee) || rawShippingFee < 0) {
      return { ok: false, message: 'Phí giao hàng mặc định phải là số nguyên không âm.' };
    }
    if (!Number.isSafeInteger(rawFreeThreshold) || rawFreeThreshold < 0) {
      return { ok: false, message: 'Ngưỡng miễn phí vận chuyển phải là số nguyên không âm.' };
    }

    const nextSettings: StoreSettingsData = {
      storeName: readStr(form, 'storeName', current.storeName, 120),
      tagline: readStr(form, 'tagline', current.tagline, 160),
      phone: readStr(form, 'phone', current.phone, 40),
      address: readStr(form, 'address', current.address, 240),
      logoUrl: current.logoUrl || '/images/logo-nemchua36.png',
      defaultShippingFee: rawShippingFee,
      freeShippingThreshold: rawFreeThreshold,
      codEnabled: readBool(form, 'codEnabled'),
      manualShippingEnabled: readBool(form, 'manualShippingEnabled'),
      notifications: {
        newOrder: readBool(form, 'notify_newOrder'),
        pendingReminder: readBool(form, 'notify_pendingReminder'),
        lowStock: readBool(form, 'notify_lowStock'),
        weeklyReport: readBool(form, 'notify_weeklyReport'),
      },
    };

    const nowIso = new Date().toISOString();
    await db
      .insert(siteConfigs)
      .values({
        key: 'store_settings',
        valueJson: JSON.stringify(nextSettings),
        updatedAt: nowIso,
      })
      .onConflictDoUpdate({
        target: siteConfigs.key,
        set: {
          valueJson: JSON.stringify(nextSettings),
          updatedAt: nowIso,
        },
      });

    revalidatePath('/admin/settings');
    revalidatePath('/admin');
    revalidatePath('/checkout');

    return { ok: true, message: 'Đã lưu cài đặt hệ thống và thanh toán/giao hàng.' };
  } catch (err) {
    if (err instanceof Error && err.message === 'UNAUTHORIZED_ADMIN') {
      return { ok: false, message: 'Bạn không có quyền quản trị.' };
    }
    return { ok: false, message: 'Lỗi khi lưu cài đặt hệ thống.' };
  }
}
