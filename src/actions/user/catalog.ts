import { and, asc, desc, eq, inArray, sql } from 'drizzle-orm';
import { categories, comboItems, combos, db, products, reviews, users, vouchers } from '@/db';
import type { Product } from '@/db';
import { todayIsoVN } from '@/components/user/format';

/** Dữ liệu đọc cho Storefront. Chỉ hiển thị sản phẩm/combo đang bán (status = 'active'). */

export interface ProductWithRating extends Product {
  rating: string;
  reviewCount: number;
}

export interface ComboSummary {
  id: number;
  name: string;
  slug: string;
  description: string;
  itemsText: string;
  servingNote: string;
  comboPrice: number;
  originalPrice: number;
  imageUrl: string;
}

async function attachRatings(rows: Product[]): Promise<ProductWithRating[]> {
  if (rows.length === 0) return [];
  const stats = await db
    .select({
      productId: reviews.productId,
      count: sql<number>`count(*)`,
      average: sql<number>`avg(${reviews.rating})`,
    })
    .from(reviews)
    .where(inArray(reviews.productId, rows.map((p) => p.id)))
    .groupBy(reviews.productId);
  const byId = new Map(stats.map((s) => [s.productId, s]));
  return rows.map((p) => {
    const s = byId.get(p.id);
    return {
      ...p,
      reviewCount: s ? Number(s.count) : 0,
      rating: s && Number(s.count) > 0 ? Number(s.average).toFixed(1) : p.ratingAvg,
    };
  });
}

export async function getActiveProducts(): Promise<ProductWithRating[]> {
  const rows = await db
    .select()
    .from(products)
    .where(eq(products.status, 'active'))
    .orderBy(desc(products.soldCount), asc(products.id));
  return attachRatings(rows);
}

export async function getActiveProductBySlug(slug: string): Promise<ProductWithRating | null> {
  const [row] = await db
    .select()
    .from(products)
    .where(and(eq(products.slug, slug), eq(products.status, 'active')))
    .limit(1);
  if (!row) return null;
  const [withRating] = await attachRatings([row]);
  return withRating;
}

export async function getCategories() {
  return db.select().from(categories).orderBy(asc(categories.id));
}

/** "Nem chua dài truyền thống" → "Nem chua dài" để ghi tắt thành phần combo. */
function shortProductName(name: string): string {
  return name.replace(/\s+(truyền thống|xứ Thanh|Thanh Hóa)$/i, '').trim();
}

export async function getActiveCombos(): Promise<ComboSummary[]> {
  const comboRows = await db
    .select()
    .from(combos)
    .where(eq(combos.status, 'active'))
    .orderBy(asc(combos.comboPrice));
  if (comboRows.length === 0) return [];

  const items = await db
    .select({
      comboId: comboItems.comboId,
      quantity: comboItems.quantity,
      name: products.name,
    })
    .from(comboItems)
    .innerJoin(products, eq(comboItems.productId, products.id))
    .where(inArray(comboItems.comboId, comboRows.map((c) => c.id)));

  return comboRows.map((combo) => ({
    id: combo.id,
    name: combo.name,
    slug: combo.slug,
    description: combo.description,
    itemsText: items
      .filter((i) => i.comboId === combo.id)
      .map((i) => `${i.quantity > 1 ? `${i.quantity} ` : ''}${shortProductName(i.name)}`)
      .join(' + '),
    servingNote: combo.servingNote ?? '',
    comboPrice: combo.comboPrice,
    originalPrice: combo.originalPrice,
    imageUrl: combo.imageUrl,
  }));
}

/** Đánh giá hiển thị ở Trang chủ: ưu tiên các đánh giá ADMIN đánh dấu "nổi bật". */
export async function getHomeTestimonials() {
  const base = db
    .select({
      id: reviews.id,
      rating: reviews.rating,
      comment: reviews.comment,
      customerName: users.fullName,
    })
    .from(reviews)
    .innerJoin(users, eq(reviews.userId, users.id));

  const featured = await base
    .where(eq(reviews.isFeaturedHome, true))
    .orderBy(desc(reviews.createdAt))
    .limit(8);
  if (featured.length > 0) return featured;

  return db
    .select({
      id: reviews.id,
      rating: reviews.rating,
      comment: reviews.comment,
      customerName: users.fullName,
    })
    .from(reviews)
    .innerJoin(users, eq(reviews.userId, users.id))
    .where(sql`${reviews.rating} >= 4`)
    .orderBy(desc(reviews.createdAt))
    .limit(8);
}

/** Voucher còn dùng được hôm nay (theo ngày bắt đầu/kết thúc và lượt dùng). */
export async function findUsableVoucher(code: string) {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return null;
  const today = todayIsoVN();
  const [voucher] = await db.select().from(vouchers).where(eq(vouchers.code, normalized)).limit(1);
  if (!voucher) return null;
  const usable =
    voucher.startDate <= today && voucher.endDate >= today && voucher.usedCount < voucher.usageLimit;
  return usable ? voucher : null;
}
