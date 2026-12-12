import { integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

// Cách đọc file này:
// - Tên bên trái (tiếng Anh, ví dụ `fullName`) là tên dùng trong code TypeScript.
// - Chuỗi trong ngoặc (tiếng Việt không dấu, ví dụ 'ho_ten') là tên thật của bảng/cột
//   trong database, là tên bạn thấy khi mở Drizzle Studio hoặc DB Browser for SQLite.
// Database cũ còn tên tiếng Anh thì chạy `npm run db:doi-ten` một lần (xem src/db/doi-ten-tieng-viet.ts).

// 1. Người dùng (Khách hàng & Quản trị viên)
export const users = sqliteTable('nguoi_dung', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  code: text('ma_nguoi_dung').notNull().unique(), // VD: KH001, ADMIN01
  fullName: text('ho_ten').notNull(),
  email: text('email').notNull().unique(),
  phone: text('so_dien_thoai').notNull(),
  passwordHash: text('mat_khau_ma_hoa').notNull(),
  address: text('dia_chi').default(''),
  role: text('vai_tro', { enum: ['customer', 'admin'] }).notNull().default('customer'),
  tier: text('hang_thanh_vien', { enum: ['new', 'loyal', 'vip'] }).notNull().default('new'),
  createdAt: text('ngay_tao').notNull(),
  avatarUrl: text('anh_dai_dien').notNull().default(''), // Đường dẫn ảnh đại diện, rỗng = dùng chữ cái đầu tên
});

// 2. Danh mục sản phẩm (Ăn liền, Chế biến, Combo...)
export const categories = sqliteTable('danh_muc', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  code: text('ma_danh_muc').notNull().unique(), // VD: DM001
  name: text('ten_danh_muc').notNull(),
  slug: text('duong_dan').notNull().unique(),
  description: text('mo_ta').notNull().default(''),
});

// 3. Sản phẩm đơn lẻ
export const products = sqliteTable('san_pham', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  code: text('ma_san_pham').notNull().unique(), // VD: NC001
  categoryId: integer('id_danh_muc')
    .notNull()
    .references(() => categories.id),
  name: text('ten_san_pham').notNull(),
  slug: text('duong_dan').notNull().unique(),
  price: integer('gia_ban').notNull(),
  originalPrice: integer('gia_goc'),
  unit: text('don_vi_tinh').notNull().default('Cọc'), // Cọc, Cây, Gói, Hộp, Hũ
  weightSpec: text('quy_cach').default('10 chiếc / cọc'),
  stock: integer('ton_kho').notNull().default(0),
  minStock: integer('ton_kho_toi_thieu').notNull().default(50),
  soldCount: integer('da_ban').notNull().default(0),
  ratingAvg: text('diem_danh_gia_tb').notNull().default('4.9'),
  description: text('mo_ta').notNull().default(''),
  ingredients: text('thanh_phan').notNull().default(''),
  storageGuide: text('huong_dan_bao_quan').notNull().default(''),
  usageGuide: text('huong_dan_su_dung').notNull().default(''),
  shelfLifeDays: integer('so_ngay_han_dung').notNull().default(7),
  imageUrl: text('hinh_anh').notNull().default(''),
  galleryJson: text('thu_vien_anh').notNull().default('[]'),
  isBestSeller: integer('ban_chay', { mode: 'boolean' }).notNull().default(false),
  isSpecialty: integer('dac_san', { mode: 'boolean' }).notNull().default(false),
  status: text('trang_thai', { enum: ['active', 'inactive'] }).notNull().default('active'),
  createdAt: text('ngay_tao').notNull(),
  updatedAt: text('ngay_cap_nhat').notNull(),
});

// 4. Combo ưu đãi
export const combos = sqliteTable('combo', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  code: text('ma_combo').notNull().unique(), // VD: CB001
  name: text('ten_combo').notNull(),
  slug: text('duong_dan').notNull().unique(),
  servingNote: text('khau_phan').default('3-5 người'),
  description: text('mo_ta').notNull().default(''),
  comboPrice: integer('gia_combo').notNull(),
  originalPrice: integer('gia_goc').notNull(),
  imageUrl: text('hinh_anh').notNull().default(''),
  status: text('trang_thai', { enum: ['active', 'inactive'] }).notNull().default('active'),
});

// 5. Chi tiết sản phẩm trong Combo
export const comboItems = sqliteTable('chi_tiet_combo', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  comboId: integer('id_combo')
    .notNull()
    .references(() => combos.id, { onDelete: 'cascade' }),
  productId: integer('id_san_pham')
    .notNull()
    .references(() => products.id),
  quantity: integer('so_luong').notNull().default(1),
});

// 6. Quản lý Lô hàng & Hạn sử dụng (FEFO)
export const inventoryBatches = sqliteTable('lo_hang', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  batchCode: text('ma_lo').notNull().unique(), // VD: NC36-2501
  productId: integer('id_san_pham')
    .notNull()
    .references(() => products.id),
  quantityInitial: integer('so_luong_nhap').notNull(),
  quantityRemaining: integer('so_luong_con_lai').notNull(),
  importPrice: integer('gia_nhap').notNull(),
  importedAt: text('ngay_nhap').notNull(),
  expiryDate: text('han_su_dung').notNull(),
  status: text('trang_thai', { enum: ['good', 'expiring_soon', 'expired'] })
    .notNull()
    .default('good'),
});

// 7. Lịch sử giao dịch kho (Nhập / Xuất / Điều chỉnh kiểm kê)
export const inventoryTransactions = sqliteTable('giao_dich_kho', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  batchId: integer('id_lo_hang').references(() => inventoryBatches.id),
  productId: integer('id_san_pham')
    .notNull()
    .references(() => products.id),
  type: text('loai_giao_dich', { enum: ['import', 'export', 'adjust'] }).notNull(),
  quantityChange: integer('so_luong_thay_doi').notNull(), // Dương hoặc âm
  note: text('ghi_chu').default(''),
  createdAt: text('ngay_tao').notNull(),
});

// 8. Mã giảm giá (Voucher)
export const vouchers = sqliteTable('ma_giam_gia', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  code: text('ma_voucher').notNull().unique(), // VD: NEMCHUA36, GIAM50K
  discountType: text('loai_giam', { enum: ['fixed', 'percent'] }).notNull(),
  discountValue: integer('gia_tri_giam').notNull(),
  minOrderValue: integer('don_toi_thieu').notNull().default(0),
  startDate: text('ngay_bat_dau').notNull(),
  endDate: text('ngay_ket_thuc').notNull(),
  usageLimit: integer('gioi_han_luot_dung').notNull().default(100),
  usedCount: integer('da_dung').notNull().default(0),
  status: text('trang_thai', { enum: ['active', 'upcoming', 'expired'] })
    .notNull()
    .default('active'),
});

// 9. Chương trình khuyến mãi (Mua X tặng Y, ưu đãi theo dịp)
export const promotions = sqliteTable('khuyen_mai', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('ten_khuyen_mai').notNull(),
  description: text('mo_ta').notNull(),
  promoType: text('loai_khuyen_mai', { enum: ['buy_x_get_y', 'order_discount', 'product_discount'] })
    .notNull()
    .default('buy_x_get_y'),
  productId: integer('id_san_pham').references(() => products.id),
  buyQty: integer('so_luong_mua').default(10),
  giftQty: integer('so_luong_tang').default(1),
  startDate: text('ngay_bat_dau').notNull(),
  endDate: text('ngay_ket_thuc').notNull(),
  status: text('trang_thai', { enum: ['active', 'upcoming', 'expired'] })
    .notNull()
    .default('active'),
});

// 10. Đơn hàng
export const orders = sqliteTable('don_hang', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  orderCode: text('ma_don_hang').notNull().unique(), // VD: NC000111
  userId: integer('id_nguoi_dung').references(() => users.id), // Null nếu Guest Checkout
  receiverName: text('ten_nguoi_nhan').notNull(),
  receiverPhone: text('sdt_nguoi_nhan').notNull(),
  shippingAddress: text('dia_chi_giao_hang').notNull(),
  note: text('ghi_chu').default(''),
  subtotal: integer('tam_tinh').notNull(),
  shippingFee: integer('phi_van_chuyen').notNull(),
  discountAmount: integer('tien_giam_gia').notNull().default(0),
  totalAmount: integer('tong_tien').notNull(),
  voucherCode: text('ma_voucher'),
  paymentMethod: text('phuong_thuc_thanh_toan').notNull().default('COD'),
  paymentStatus: text('trang_thai_thanh_toan', { enum: ['unpaid', 'paid'] })
    .notNull()
    .default('unpaid'),
  orderStatus: text('trang_thai_don', {
    enum: ['pending', 'processing', 'shipping', 'delivered', 'cancelled'],
  })
    .notNull()
    .default('pending'),
  createdAt: text('ngay_tao').notNull(),
});

// 11. Chi tiết sản phẩm trong Đơn hàng
export const orderItems = sqliteTable('chi_tiet_don_hang', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  orderId: integer('id_don_hang')
    .notNull()
    .references(() => orders.id, { onDelete: 'cascade' }),
  productId: integer('id_san_pham').references(() => products.id),
  comboId: integer('id_combo').references(() => combos.id),
  itemName: text('ten_mat_hang').notNull(),
  unitPrice: integer('don_gia').notNull(),
  quantity: integer('so_luong').notNull(),
  lineTotal: integer('thanh_tien').notNull(),
});

// 12. Lịch sử cập nhật trạng thái đơn hàng
export const orderStatusLogs = sqliteTable('lich_su_trang_thai_don', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  orderId: integer('id_don_hang')
    .notNull()
    .references(() => orders.id, { onDelete: 'cascade' }),
  status: text('trang_thai').notNull(),
  note: text('ghi_chu').default(''),
  createdAt: text('ngay_tao').notNull(),
});

// 13. Đánh giá sản phẩm
export const reviews = sqliteTable('danh_gia', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  productId: integer('id_san_pham')
    .notNull()
    .references(() => products.id),
  userId: integer('id_nguoi_dung')
    .notNull()
    .references(() => users.id),
  orderId: integer('id_don_hang').references(() => orders.id),
  rating: integer('so_sao').notNull(), // 1 - 5
  comment: text('noi_dung').notNull(),
  adminReply: text('phan_hoi_cua_shop'),
  status: text('trang_thai', { enum: ['pending', 'replied'] }).notNull().default('pending'),
  isFeaturedHome: integer('hien_trang_chu', { mode: 'boolean' }).notNull().default(false),
  createdAt: text('ngay_tao').notNull(),
  imagesJson: text('anh_danh_gia').notNull().default('[]'), // Mảng JSON đường dẫn ảnh khách gửi kèm
});

// 13b. Lượt bấm "Hữu ích" cho một đánh giá (mỗi tài khoản một lượt cho mỗi đánh giá)
export const reviewHelpfuls = sqliteTable(
  'luot_huu_ich_danh_gia',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    reviewId: integer('id_danh_gia')
      .notNull()
      .references(() => reviews.id, { onDelete: 'cascade' }),
    userId: integer('id_nguoi_dung')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    createdAt: text('ngay_tao').notNull(),
  },
  (table) => [uniqueIndex('luot_huu_ich_danh_gia_moi_nguoi_mot_lan').on(table.reviewId, table.userId)]
);

// 13c. Phản hồi của khách hàng dưới một đánh giá (phản hồi của shop vẫn nằm ở cột phan_hoi_cua_shop)
export const reviewReplies = sqliteTable('phan_hoi_danh_gia', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  reviewId: integer('id_danh_gia')
    .notNull()
    .references(() => reviews.id, { onDelete: 'cascade' }),
  userId: integer('id_nguoi_dung')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  content: text('noi_dung').notNull(),
  createdAt: text('ngay_tao').notNull(),
});

// 14. Tin nhắn Chat tư vấn
export const chatMessages = sqliteTable('tin_nhan_chat', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  sessionId: text('ma_phien_chat').notNull(),
  userId: integer('id_nguoi_dung').references(() => users.id),
  senderRole: text('nguoi_gui', { enum: ['customer', 'shop'] }).notNull(),
  content: text('noi_dung').notNull(),
  relatedOrderCode: text('ma_don_lien_quan'),
  createdAt: text('ngay_tao').notNull(),
});

// 15. Cấu hình CMS Trang chủ & Cài đặt Hệ thống (Key-Value JSON)
export const siteConfigs = sqliteTable('cau_hinh_website', {
  key: text('ten_cau_hinh').primaryKey(), // VD: 'cms_banner', 'store_settings', 'shipping_payment'
  valueJson: text('gia_tri_json').notNull(),
  updatedAt: text('ngay_cap_nhat').notNull(),
});

export type User = typeof users.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type Product = typeof products.$inferSelect;
export type Combo = typeof combos.$inferSelect;
export type InventoryBatch = typeof inventoryBatches.$inferSelect;
export type Voucher = typeof vouchers.$inferSelect;
export type Promotion = typeof promotions.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type Review = typeof reviews.$inferSelect;
export type ReviewHelpful = typeof reviewHelpfuls.$inferSelect;
export type ReviewReply = typeof reviewReplies.$inferSelect;
