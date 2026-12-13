// Thêm dữ liệu mẫu phần đánh giá (ảnh đại diện, ảnh đánh giá, lượt Hữu ích, phản hồi, ảnh phụ sản phẩm)
// vào database ĐÃ CÓ dữ liệu. Chạy một lần sau `npm run db:push`:
//   npx tsx src/db/them-danh-gia-mau.ts
//
// Không xóa gì. Ba đánh giá mẫu cũ của seed được bỏ chọn "Hiện trang chủ" để Trang chủ hiện đúng
// bốn đánh giá như Figma (ADMIN vẫn chọn lại được ở trang Đánh giá).
import bcrypt from 'bcryptjs';
import { and, eq, inArray } from 'drizzle-orm';
import { addDemoReviews } from './danh-gia-mau';
import { db } from './index';
import { reviews } from './schema';

const OLD_SEED_COMMENTS = [
  'Nem rất ngon, vị chua vừa, giòn dai sần sật, đóng gói lá chuối tươi sạch sẽ. Sẽ ủng hộ cửa hàng dài dài!',
  'Đúng chuẩn nem Thanh Hóa, giao ra Hà Nội nhanh và vẫn giữ lạnh rất tốt.',
  'Mua combo rất tiện và tiết kiệm, gia đình ai cũng khen ngon. Mong shop giao sớm hơn buổi sáng.',
];

async function main() {
  const passwordHash = await bcrypt.hash('123456', 10);
  const summary = await db.transaction(async (tx) => {
    const result = await addDemoReviews(tx, passwordHash);
    if (result.reviews > 0) {
      await tx
        .update(reviews)
        .set({ isFeaturedHome: false })
        .where(and(inArray(reviews.comment, OLD_SEED_COMMENTS), eq(reviews.isFeaturedHome, true)));
    }
    return result;
  });
  console.log(
    `Đã thêm ${summary.users} khách hàng, ${summary.reviews} đánh giá, ${summary.votes} lượt Hữu ích, ` +
      `${summary.replies} phản hồi${summary.gallery ? ', ảnh phụ cho Nem chua truyền thống' : ''}.`
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
