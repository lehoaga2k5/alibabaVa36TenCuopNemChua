// Dữ liệu mẫu cho phần "Đánh giá từ khách hàng" theo Figma (Trang chủ 243:36201 và Chi tiết sản phẩm 432:2406):
// khách hàng có ảnh đại diện, đánh giá có ảnh đính kèm, lượt "Hữu ích" và một phản hồi.
//
// - seed.ts gọi hàm này khi tạo database mới.
// - Database đã có dữ liệu: chạy `npx tsx src/db/them-danh-gia-mau.ts` một lần.
// Chạy lại nhiều lần cũng an toàn: thứ gì đã có thì bỏ qua, không xóa dữ liệu nào.
import { and, eq, inArray } from 'drizzle-orm';
import type { db as database } from './index';
import { products, reviewHelpfuls, reviewReplies, reviews, users } from './schema';

type Database = typeof database;
type Transaction = Parameters<Parameters<Database['transaction']>[0]>[0];
export type Executor = Database | Transaction;

const AVATAR = '/images/user/avatars/';
const PHOTO = '/images/user/reviews/';

/** Ảnh phụ của "Nem chua truyền thống" (Figma 435:3530: ảnh chính + các ảnh nhỏ bên dưới). */
export const NEM_DAI_SLUG = 'nem-chua-dai-truyen-thong';
export const NEM_DAI_GALLERY = [
  '/images/user/products/nem-chua-dai-truyen-thong-2.webp',
  '/images/user/products/nem-chua-dai-truyen-thong-3.webp',
  '/images/user/products/nem-chua-dai-truyen-thong-4.webp',
];

const REVIEWERS = [
  { code: 'KH005', fullName: 'Nguyễn Thị Lan', email: 'nguyenthilan@example.com', phone: '0915234871', avatar: 'nguyen-thi-lan.webp' },
  { code: 'KH006', fullName: 'Trần Văn Nam', email: 'tranvannam@example.com', phone: '0936458210', avatar: 'tran-van-nam.webp' },
  { code: 'KH007', fullName: 'Lê Thu Hà', email: 'lethuha@example.com', phone: '0978123654', avatar: 'le-thu-ha.webp' },
  { code: 'KH008', fullName: 'Nguyễn Thế Tùng', email: 'nguyenthetung@example.com', phone: '0389654127', avatar: 'nguyen-the-tung.webp' },
  { code: 'KH009', fullName: 'Nguyễn Thu Hà', email: 'nguyenthuha@example.com', phone: '0945871236', avatar: 'nguyen-thu-ha.webp' },
  { code: 'KH010', fullName: 'Trần Minh Đức', email: 'tranminhduc@example.com', phone: '0962347815', avatar: 'tran-minh-duc.webp' },
  { code: 'KH011', fullName: 'Lê Thị Mai', email: 'lethimai@example.com', phone: '0857412369', avatar: 'le-thi-mai.webp' },
];

const DEMO_REVIEWS = [
  // Bốn đánh giá chạy ngang ở Trang chủ (Figma 243:36201).
  {
    by: 'KH005',
    slug: NEM_DAI_SLUG,
    rating: 5,
    comment: 'Nem rất ngon, vị chua vừa, giòn dai, đóng gói cẩn thận. Sẽ ủng hộ lâu dài!',
    images: [`${PHOTO}mam-nem-chua.webp`, `${PHOTO}nem-cham-tuong-ot.webp`],
    home: true,
    createdAt: '2026-11-20T09:15:00.000Z',
  },
  {
    by: 'KH006',
    slug: 'nem-coi-xu-thanh',
    rating: 5,
    comment: 'Đúng chuẩn nem Thanh Hóa, hương vị truyền thống, giao hàng nhanh và còn giữ lạnh rất tốt.',
    images: [],
    home: true,
    createdAt: '2026-11-21T11:40:00.000Z',
  },
  {
    by: 'KH007',
    slug: 'nem-coi-xu-thanh',
    rating: 5,
    comment: 'Mua combo rất tiện và tiết kiệm. Gia đình mình ai cũng khen ngon, đặc biệt là nem cối.',
    images: [],
    home: true,
    createdAt: '2026-11-22T19:05:00.000Z',
  },
  {
    by: 'KH008',
    slug: NEM_DAI_SLUG,
    rating: 5,
    comment:
      'Lần đầu mua nhưng rất ưng ý. Cả gia đình đều thích, nem chắc thịt, thơm ngon. Chắc chắn sẽ tiếp tục ủng hộ và giới thiệu cho bạn bè.',
    images: [`${PHOTO}nem-buoc-lat.webp`],
    home: true,
    createdAt: '2026-11-23T08:30:00.000Z',
  },
  // Ba đánh giá ở trang Chi tiết sản phẩm (Figma 432:2406).
  {
    by: 'KH011',
    slug: NEM_DAI_SLUG,
    rating: 4,
    comment: 'Nem ngon, đóng gói đẹp. Giao hàng hơi chậm 1 ngày nhưng vẫn rất hài lòng.',
    images: [],
    home: false,
    createdAt: '2026-12-05T10:20:00.000Z',
  },
  {
    by: 'KH010',
    slug: NEM_DAI_SLUG,
    rating: 5,
    comment: 'Chuẩn vị Thanh Hóa, thơm và đậm đà. Sẽ ủng hộ lại!',
    images: [],
    home: false,
    createdAt: '2026-12-07T15:45:00.000Z',
  },
  {
    by: 'KH009',
    slug: NEM_DAI_SLUG,
    rating: 5,
    comment: 'Nem ăn rất ngon, vị chua vừa, giòn sần sật. Đóng gói cẩn thận, giao hàng nhanh.',
    images: [`${PHOTO}nem-cat-doi.webp`, `${PHOTO}nem-goi-la.webp`],
    home: false,
    createdAt: '2026-12-10T09:00:00.000Z',
  },
];

/** Ai đã bấm "Hữu ích" cho đánh giá của ai (KH001 để trống để người thử còn bấm được). */
const HELPFUL_VOTES: Record<string, string[]> = {
  KH009: ['KH002', 'KH003', 'KH004', 'KH005', 'KH006', 'KH007', 'KH008', 'KH010', 'KH011'],
  KH010: ['KH002', 'KH003', 'KH005', 'KH006', 'KH008', 'KH009', 'KH011'],
  KH011: ['KH002', 'KH004', 'KH006', 'KH009', 'KH010'],
  KH005: ['KH003', 'KH008', 'KH009'],
  KH008: ['KH005', 'KH007'],
};

const REPLIES = [
  {
    to: 'KH009',
    by: 'KH011',
    content: 'Ảnh nhìn ngon quá, đợt trước mình mua cũng giòn y như vậy. Cảm ơn bạn đã chia sẻ!',
    createdAt: '2026-12-10T13:25:00.000Z',
  },
];

export interface DemoReviewSummary {
  users: number;
  reviews: number;
  votes: number;
  replies: number;
  gallery: boolean;
}

export async function addDemoReviews(tx: Executor, passwordHash: string): Promise<DemoReviewSummary> {
  const summary: DemoReviewSummary = { users: 0, reviews: 0, votes: 0, replies: 0, gallery: false };

  // 1. Khách hàng có ảnh đại diện (bỏ qua nếu mã hoặc email đã có).
  for (const person of REVIEWERS) {
    const [byCode] = await tx.select({ id: users.id }).from(users).where(eq(users.code, person.code)).limit(1);
    const [byEmail] = await tx.select({ id: users.id }).from(users).where(eq(users.email, person.email)).limit(1);
    if (byCode || byEmail) continue;
    await tx.insert(users).values({
      code: person.code,
      fullName: person.fullName,
      email: person.email,
      phone: person.phone,
      passwordHash,
      address: '',
      role: 'customer',
      tier: 'loyal',
      avatarUrl: `${AVATAR}${person.avatar}`,
      createdAt: '2026-10-15T08:00:00.000Z',
    });
    summary.users += 1;
  }

  const codes = ['KH001', 'KH002', 'KH003', 'KH004', ...REVIEWERS.map((r) => r.code)];
  const people = await tx.select({ id: users.id, code: users.code }).from(users).where(inArray(users.code, codes));
  const userId = (code: string) => people.find((p) => p.code === code)?.id;

  // 2. Đánh giá có ảnh đính kèm.
  const reviewIdByAuthor = new Map<string, number>();
  for (const item of DEMO_REVIEWS) {
    const authorId = userId(item.by);
    const [product] = await tx.select({ id: products.id }).from(products).where(eq(products.slug, item.slug)).limit(1);
    if (!authorId || !product) continue;

    const [existing] = await tx
      .select({ id: reviews.id })
      .from(reviews)
      .where(and(eq(reviews.userId, authorId), eq(reviews.productId, product.id), eq(reviews.comment, item.comment)))
      .limit(1);
    if (existing) {
      reviewIdByAuthor.set(item.by, existing.id);
      continue;
    }
    const [inserted] = await tx
      .insert(reviews)
      .values({
        productId: product.id,
        userId: authorId,
        orderId: null,
        rating: item.rating,
        comment: item.comment,
        adminReply: null,
        status: 'pending',
        isFeaturedHome: item.home,
        createdAt: item.createdAt,
        imagesJson: JSON.stringify(item.images),
      })
      .returning({ id: reviews.id });
    reviewIdByAuthor.set(item.by, inserted.id);
    summary.reviews += 1;
  }

  // 3. Lượt "Hữu ích" (chỉ mục duy nhất chặn trùng).
  for (const [author, voters] of Object.entries(HELPFUL_VOTES)) {
    const reviewId = reviewIdByAuthor.get(author);
    if (!reviewId) continue;
    for (const voter of voters) {
      const voterId = userId(voter);
      if (!voterId) continue;
      const result = await tx
        .insert(reviewHelpfuls)
        .values({ reviewId, userId: voterId, createdAt: '2026-12-11T08:00:00.000Z' })
        .onConflictDoNothing()
        .returning({ id: reviewHelpfuls.id });
      summary.votes += result.length;
    }
  }

  // 4. Phản hồi của khách dưới đánh giá.
  for (const reply of REPLIES) {
    const reviewId = reviewIdByAuthor.get(reply.to);
    const authorId = userId(reply.by);
    if (!reviewId || !authorId) continue;
    const [existing] = await tx
      .select({ id: reviewReplies.id })
      .from(reviewReplies)
      .where(and(eq(reviewReplies.reviewId, reviewId), eq(reviewReplies.userId, authorId), eq(reviewReplies.content, reply.content)))
      .limit(1);
    if (existing) continue;
    await tx.insert(reviewReplies).values({ reviewId, userId: authorId, content: reply.content, createdAt: reply.createdAt });
    summary.replies += 1;
  }

  // 5. Ảnh phụ cho Nem chua truyền thống, chỉ khi sản phẩm chưa có ảnh phụ nào (không ghi đè ảnh ADMIN đã đặt).
  const [nemDai] = await tx
    .select({ id: products.id, galleryJson: products.galleryJson })
    .from(products)
    .where(eq(products.slug, NEM_DAI_SLUG))
    .limit(1);
  if (nemDai && (nemDai.galleryJson || '[]') === '[]') {
    await tx.update(products).set({ galleryJson: JSON.stringify(NEM_DAI_GALLERY) }).where(eq(products.id, nemDai.id));
    summary.gallery = true;
  }

  return summary;
}
