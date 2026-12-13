import { and, asc, desc, eq, inArray, ne, sql } from 'drizzle-orm';
import {
  categories,
  comboItems,
  combos,
  db,
  orderItems,
  orders,
  products,
  reviewHelpfuls,
  reviewReplies,
  reviews,
  users,
  vouchers,
} from '@/db';
import type { Product } from '@/db';
import { todayIsoVN } from '@/components/user/format';
import { toSearchKey, type CatalogSort } from '@/components/user/catalog-options';
import { parseReviewImages } from '@/components/user/review-rules';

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
  /** Kiểu Trang chủ: "3 Nem dài + 2 Nem cối + Nem vuông" (chỉ ghi số khi lớn hơn 1). */
  itemsText: string;
  /** Kiểu trang Sản phẩm/Combo: "1 nem dài + 1 nem cối" (luôn ghi số, viết thường). */
  itemsCountText: string;
  servingNote: string;
  comboPrice: number;
  originalPrice: number;
  imageUrl: string;
  /** false khi một thành phần của combo ngừng bán hoặc không đủ tồn kho. */
  available: boolean;
  /** Số combo đã bán (cộng từ các đơn chưa hủy), dùng cho "Bán chạy nhất". */
  soldCount: number;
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
      // Điểm hiển thị tính từ đánh giá thật; chưa có đánh giá thì để 0 (giao diện ghi 'Chưa có đánh giá').
      rating: s && Number(s.count) > 0 ? Number(s.average).toFixed(1) : '0.0',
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
// Trong dòng thành phần combo, Figma gọi "Nem chua truyền thống" là "Nem dài"
// để phân biệt với nem vuông, nem cối. Tra theo slug vì slug không đổi khi ADMIN sửa tên.
const COMBO_PART_NAMES: Record<string, string> = {
  'nem-chua-dai-truyen-thong': 'Nem dài',
};

function shortProductName(name: string, slug: string): string {
  return COMBO_PART_NAMES[slug] ?? name.replace(/\s+(truyền thống|xứ Thanh|Thanh Hóa)$/i, '').trim();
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
      slug: products.slug,
      stock: products.stock,
      status: products.status,
    })
    .from(comboItems)
    .innerJoin(products, eq(comboItems.productId, products.id))
    .where(inArray(comboItems.comboId, comboRows.map((c) => c.id)))
    .orderBy(asc(comboItems.id));

  const sold = await db
    .select({
      comboId: orderItems.comboId,
      total: sql<number>`coalesce(sum(${orderItems.quantity}), 0)`,
    })
    .from(orderItems)
    .innerJoin(orders, eq(orderItems.orderId, orders.id))
    .where(
      and(
        inArray(orderItems.comboId, comboRows.map((c) => c.id)),
        ne(orders.orderStatus, 'cancelled')
      )
    )
    .groupBy(orderItems.comboId);

  return comboRows.map((combo) => {
    const parts = items.filter((i) => i.comboId === combo.id);
    return {
    id: combo.id,
    name: combo.name,
    slug: combo.slug,
    description: combo.description,
    itemsText: parts
      .map((i) => `${i.quantity > 1 ? `${i.quantity} ` : ''}${shortProductName(i.name, i.slug)}`)
      .join(' + '),
    itemsCountText: parts
      .map((i) => `${i.quantity} ${shortProductName(i.name, i.slug).toLocaleLowerCase('vi')}`)
      .join(' + '),
    servingNote: combo.servingNote ?? '',
    comboPrice: combo.comboPrice,
    originalPrice: combo.originalPrice,
    imageUrl: combo.imageUrl,
    available:
      parts.length > 0 &&
      parts.every((p) => p.status === 'active' && p.stock >= p.quantity),
    soldCount: Number(sold.find((s) => s.comboId === combo.id)?.total ?? 0),
    };
  });
}

/** Đánh giá hiển thị ở Trang chủ: ưu tiên các đánh giá ADMIN đánh dấu "nổi bật". */
export interface HomeTestimonial {
  id: number;
  rating: number;
  comment: string;
  customerName: string;
  customerAvatar: string;
}

/** Đánh giá ADMIN chọn "Hiện trang chủ"; chưa chọn cái nào thì lấy các đánh giá 4–5 sao mới nhất. */
export async function getHomeTestimonials(): Promise<HomeTestimonial[]> {
  const columns = {
    id: reviews.id,
    rating: reviews.rating,
    comment: reviews.comment,
    customerName: users.fullName,
    customerAvatar: users.avatarUrl,
  };

  const featured = await db
    .select(columns)
    .from(reviews)
    .innerJoin(users, eq(reviews.userId, users.id))
    .where(eq(reviews.isFeaturedHome, true))
    .orderBy(asc(reviews.createdAt))
    .limit(8);
  if (featured.length > 0) return featured;

  return db
    .select(columns)
    .from(reviews)
    .innerJoin(users, eq(reviews.userId, users.id))
    .where(sql`${reviews.rating} >= 4`)
    .orderBy(desc(reviews.createdAt))
    .limit(8);
}

/* ---------- Trang chi tiết combo ---------- */

export interface ComboPart {
  productId: number;
  name: string;
  slug: string;
  imageUrl: string;
  weightSpec: string;
  quantity: number;
  price: number;
  /** Sản phẩm đang bán (link tới trang chi tiết được). */
  active: boolean;
}

export interface ComboDetail extends ComboSummary {
  parts: ComboPart[];
  /** Số combo tối đa còn mua được theo tồn kho của từng thành phần (tối đa 99). */
  maxQuantity: number;
}

export async function getActiveComboBySlug(slug: string): Promise<ComboDetail | null> {
  const [combo] = await db
    .select({ id: combos.id })
    .from(combos)
    .where(and(eq(combos.slug, slug), eq(combos.status, 'active')))
    .limit(1);
  if (!combo) return null;

  const summary = (await getActiveCombos()).find((c) => c.id === combo.id);
  if (!summary) return null;

  const rows = await db
    .select({
      productId: products.id,
      name: products.name,
      slug: products.slug,
      imageUrl: products.imageUrl,
      weightSpec: products.weightSpec,
      quantity: comboItems.quantity,
      price: products.price,
      stock: products.stock,
      status: products.status,
    })
    .from(comboItems)
    .innerJoin(products, eq(comboItems.productId, products.id))
    .where(eq(comboItems.comboId, combo.id))
    .orderBy(asc(comboItems.id));

  const maxQuantity = rows.length
    ? Math.min(
        99,
        ...rows.map((r) => (r.status === 'active' && r.quantity > 0 ? Math.floor(r.stock / r.quantity) : 0))
      )
    : 0;

  return {
    ...summary,
    parts: rows.map((r) => ({
      productId: r.productId,
      name: r.name,
      slug: r.slug,
      imageUrl: r.imageUrl,
      weightSpec: r.weightSpec ?? '',
      quantity: r.quantity,
      price: r.price,
      active: r.status === 'active',
    })),
    maxQuantity: Math.max(0, maxQuantity),
  };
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

/* ---------- Nhóm, tìm kiếm và sắp xếp cho trang Sản phẩm ---------- */

/**
 * Nhóm "Nem & món từ nem" theo Figma = các món có tên bắt đầu bằng "Nem".
 * Danh mục trong database (Ăn liền / Chế biến / Đặc sản quà biếu) không trùng
 * với 3 nhóm của Figma, nên tạm phân nhóm theo tên (xem docs/USER_DEVELOPMENT_STATUS.md).
 */
export function isNemProduct(product: { name: string }): boolean {
  return /^nem(\s|$)/.test(toSearchKey(product.name));
}

export function sortProducts(list: ProductWithRating[], sort: CatalogSort): ProductWithRating[] {
  const copy = [...list];
  switch (sort) {
    case 'best':
      return copy.sort((a, b) => b.soldCount - a.soldCount);
    default:
      // Mặc định: món bán chạy được ghim lên trước, sau đó theo lượt bán.
      return copy.sort(
        (a, b) => Number(b.isBestSeller) - Number(a.isBestSeller) || b.soldCount - a.soldCount
      );
  }
}

export function sortCombos(list: ComboSummary[], sort: CatalogSort): ComboSummary[] {
  const copy = [...list];
  switch (sort) {
    case 'best':
      return copy.sort((a, b) => b.soldCount - a.soldCount || b.comboPrice - a.comboPrice);
    case 'default': {
      // Mặc định giống Figma: combo giá cao nhất làm thẻ nổi bật ("Combo Gia đình"),
      // các combo còn lại xếp giá tăng dần (Thử vị → Song Hành → Đổi vị → Đủ vị xứ Thanh).
      const ascending = copy.sort((a, b) => a.comboPrice - b.comboPrice);
      const biggest = ascending.pop();
      return biggest ? [biggest, ...ascending] : ascending;
    }
    default:
      return copy;
  }
}

/* ---------- Trang chi tiết sản phẩm ---------- */

export interface ReviewReplyView {
  id: number;
  content: string;
  createdAt: string;
  authorName: string;
  authorAvatar: string;
}

export interface PublicReview {
  id: number;
  rating: number;
  comment: string;
  adminReply: string | null;
  createdAt: string;
  customerName: string;
  customerAvatar: string;
  /** Ảnh khách gửi kèm (cột anh_danh_gia). */
  images: string[];
  helpfulCount: number;
  /** Người đang xem đã bấm "Hữu ích" cho đánh giá này chưa. */
  helpedByViewer: boolean;
  /** Đánh giá do chính người đang xem viết (không tự bấm Hữu ích cho mình). */
  writtenByViewer: boolean;
  replies: ReviewReplyView[];
}

/** Đánh giá của một sản phẩm, kèm lượt Hữu ích và phản hồi. viewerId = khách đang đăng nhập (nếu có). */
export async function getProductReviews(productId: number, viewerId: number | null = null): Promise<PublicReview[]> {
  const rows = await db
    .select({
      id: reviews.id,
      userId: reviews.userId,
      rating: reviews.rating,
      comment: reviews.comment,
      adminReply: reviews.adminReply,
      createdAt: reviews.createdAt,
      imagesJson: reviews.imagesJson,
      customerName: users.fullName,
      customerAvatar: users.avatarUrl,
    })
    .from(reviews)
    .innerJoin(users, eq(reviews.userId, users.id))
    .where(eq(reviews.productId, productId))
    .orderBy(desc(reviews.createdAt));
  if (rows.length === 0) return [];

  const ids = rows.map((r) => r.id);
  const [votes, replies] = await Promise.all([
    db
      .select({ reviewId: reviewHelpfuls.reviewId, userId: reviewHelpfuls.userId })
      .from(reviewHelpfuls)
      .where(inArray(reviewHelpfuls.reviewId, ids)),
    db
      .select({
        id: reviewReplies.id,
        reviewId: reviewReplies.reviewId,
        content: reviewReplies.content,
        createdAt: reviewReplies.createdAt,
        authorName: users.fullName,
        authorAvatar: users.avatarUrl,
      })
      .from(reviewReplies)
      .innerJoin(users, eq(reviewReplies.userId, users.id))
      .where(inArray(reviewReplies.reviewId, ids))
      .orderBy(asc(reviewReplies.createdAt)),
  ]);

  return rows.map(({ userId, imagesJson, ...review }) => {
    const reviewVotes = votes.filter((v) => v.reviewId === review.id);
    return {
      ...review,
      images: parseReviewImages(imagesJson),
      helpfulCount: reviewVotes.length,
      helpedByViewer: viewerId !== null && reviewVotes.some((v) => v.userId === viewerId),
      writtenByViewer: viewerId !== null && userId === viewerId,
      replies: replies
        .filter((r) => r.reviewId === review.id)
        .map((r) => ({
          id: r.id,
          content: r.content,
          createdAt: r.createdAt,
          authorName: r.authorName,
          authorAvatar: r.authorAvatar,
        })),
    };
  });
}

/** Ảnh chính + các ảnh phụ trong galleryJson (bỏ trùng, bỏ giá trị không hợp lệ). */
export function productImages(product: Pick<Product, 'imageUrl' | 'galleryJson'>): string[] {
  let gallery: unknown = [];
  try {
    gallery = JSON.parse(product.galleryJson || '[]');
  } catch {
    gallery = [];
  }
  const extra = Array.isArray(gallery)
    ? gallery.filter((url): url is string => typeof url === 'string' && url.trim() !== '')
    : [];
  return [...new Set([product.imageUrl, ...extra])];
}

/** "Có thể bạn cũng thích": ưu tiên món cùng nhóm, sau đó món bán chạy. */
export async function getRelatedProducts(product: Product, limit = 4): Promise<ProductWithRating[]> {
  const others = (await getActiveProducts()).filter((p) => p.id !== product.id);
  const sameGroup = others.filter((p) => isNemProduct(p) === isNemProduct(product));
  const rest = others.filter((p) => !sameGroup.includes(p));
  return [...sameGroup, ...rest].slice(0, limit);
}
