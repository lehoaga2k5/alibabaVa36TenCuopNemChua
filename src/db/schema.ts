import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

// 1. Người dùng (Khách hàng & Quản trị viên)
export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  code: text('code').notNull().unique(), // VD: KH001, ADMIN01
  fullName: text('full_name').notNull(),
  email: text('email').notNull().unique(),
  phone: text('phone').notNull(),
  passwordHash: text('password_hash').notNull(),
  address: text('address').default(''),
  role: text('role', { enum: ['customer', 'admin'] }).notNull().default('customer'),
  tier: text('tier', { enum: ['new', 'loyal', 'vip'] }).notNull().default('new'),
  createdAt: text('created_at').notNull(),
});

// 2. Danh mục sản phẩm (Ăn liền, Chế biến, Combo...)
export const categories = sqliteTable('categories', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  code: text('code').notNull().unique(), // VD: DM001
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description').notNull().default(''),
});

// 3. Sản phẩm đơn lẻ
export const products = sqliteTable('products', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  code: text('code').notNull().unique(), // VD: NC001
  categoryId: integer('category_id')
    .notNull()
    .references(() => categories.id),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  price: integer('price').notNull(),
  originalPrice: integer('original_price'),
  unit: text('unit').notNull().default('Cọc'), // Cọc, Cây, Gói, Hộp, Hũ
  weightSpec: text('weight_spec').default('10 chiếc / cọc'),
  stock: integer('stock').notNull().default(0),
  minStock: integer('min_stock').notNull().default(50),
  soldCount: integer('sold_count').notNull().default(0),
  ratingAvg: text('rating_avg').notNull().default('4.9'),
  description: text('description').notNull().default(''),
  ingredients: text('ingredients').notNull().default(''),
  storageGuide: text('storage_guide').notNull().default(''),
  usageGuide: text('usage_guide').notNull().default(''),
  shelfLifeDays: integer('shelf_life_days').notNull().default(7),
  imageUrl: text('image_url').notNull().default(''),
  galleryJson: text('gallery_json').notNull().default('[]'),
  isBestSeller: integer('is_best_seller', { mode: 'boolean' }).notNull().default(false),
  isSpecialty: integer('is_specialty', { mode: 'boolean' }).notNull().default(false),
  status: text('status', { enum: ['active', 'inactive'] }).notNull().default('active'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

// 4. Combo ưu đãi
export const combos = sqliteTable('combos', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  code: text('code').notNull().unique(), // VD: CB001
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  servingNote: text('serving_note').default('3-5 người'),
  description: text('description').notNull().default(''),
  comboPrice: integer('combo_price').notNull(),
  originalPrice: integer('original_price').notNull(),
  imageUrl: text('image_url').notNull().default(''),
  status: text('status', { enum: ['active', 'inactive'] }).notNull().default('active'),
});

// 5. Chi tiết sản phẩm trong Combo
export const comboItems = sqliteTable('combo_items', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  comboId: integer('combo_id')
    .notNull()
    .references(() => combos.id, { onDelete: 'cascade' }),
  productId: integer('product_id')
    .notNull()
    .references(() => products.id),
  quantity: integer('quantity').notNull().default(1),
});

// 6. Quản lý Lô hàng & Hạn sử dụng (FEFO)
export const inventoryBatches = sqliteTable('inventory_batches', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  batchCode: text('batch_code').notNull().unique(), // VD: NC36-2501
  productId: integer('product_id')
    .notNull()
    .references(() => products.id),
  quantityInitial: integer('quantity_initial').notNull(),
  quantityRemaining: integer('quantity_remaining').notNull(),
  importPrice: integer('import_price').notNull(),
  importedAt: text('imported_at').notNull(),
  expiryDate: text('expiry_date').notNull(),
  status: text('status', { enum: ['good', 'expiring_soon', 'expired'] })
    .notNull()
    .default('good'),
});

// 7. Lịch sử giao dịch kho (Nhập / Xuất / Điều chỉnh kiểm kê)
export const inventoryTransactions = sqliteTable('inventory_transactions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  batchId: integer('batch_id').references(() => inventoryBatches.id),
  productId: integer('product_id')
    .notNull()
    .references(() => products.id),
  type: text('type', { enum: ['import', 'export', 'adjust'] }).notNull(),
  quantityChange: integer('quantity_change').notNull(), // Dương hoặc âm
  note: text('note').default(''),
  createdAt: text('created_at').notNull(),
});

// 8. Mã giảm giá (Voucher)
export const vouchers = sqliteTable('vouchers', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  code: text('code').notNull().unique(), // VD: NEMCHUA36, GIAM50K
  discountType: text('discount_type', { enum: ['fixed', 'percent'] }).notNull(),
  discountValue: integer('discount_value').notNull(),
  minOrderValue: integer('min_order_value').notNull().default(0),
  startDate: text('start_date').notNull(),
  endDate: text('end_date').notNull(),
  usageLimit: integer('usage_limit').notNull().default(100),
  usedCount: integer('used_count').notNull().default(0),
  status: text('status', { enum: ['active', 'upcoming', 'expired'] })
    .notNull()
    .default('active'),
});

// 9. Chương trình khuyến mãi (Mua X tặng Y, ưu đãi theo dịp)
export const promotions = sqliteTable('promotions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  description: text('description').notNull(),
  promoType: text('promo_type', { enum: ['buy_x_get_y', 'order_discount', 'product_discount'] })
    .notNull()
    .default('buy_x_get_y'),
  productId: integer('product_id').references(() => products.id),
  buyQty: integer('buy_qty').default(10),
  giftQty: integer('gift_qty').default(1),
  startDate: text('start_date').notNull(),
  endDate: text('end_date').notNull(),
  status: text('status', { enum: ['active', 'upcoming', 'expired'] })
    .notNull()
    .default('active'),
});

// 10. Đơn hàng
export const orders = sqliteTable('orders', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  orderCode: text('order_code').notNull().unique(), // VD: NC000111
  userId: integer('user_id').references(() => users.id), // Null nếu Guest Checkout
  receiverName: text('receiver_name').notNull(),
  receiverPhone: text('receiver_phone').notNull(),
  shippingAddress: text('shipping_address').notNull(),
  note: text('note').default(''),
  subtotal: integer('subtotal').notNull(),
  shippingFee: integer('shipping_fee').notNull(),
  discountAmount: integer('discount_amount').notNull().default(0),
  totalAmount: integer('total_amount').notNull(),
  voucherCode: text('voucher_code'),
  paymentMethod: text('payment_method').notNull().default('COD'),
  paymentStatus: text('payment_status', { enum: ['unpaid', 'paid'] })
    .notNull()
    .default('unpaid'),
  orderStatus: text('order_status', {
    enum: ['pending', 'processing', 'shipping', 'delivered', 'cancelled'],
  })
    .notNull()
    .default('pending'),
  createdAt: text('created_at').notNull(),
});

// 11. Chi tiết sản phẩm trong Đơn hàng
export const orderItems = sqliteTable('order_items', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  orderId: integer('order_id')
    .notNull()
    .references(() => orders.id, { onDelete: 'cascade' }),
  productId: integer('product_id').references(() => products.id),
  comboId: integer('combo_id').references(() => combos.id),
  itemName: text('item_name').notNull(),
  unitPrice: integer('unit_price').notNull(),
  quantity: integer('quantity').notNull(),
  lineTotal: integer('line_total').notNull(),
});

// 12. Lịch sử cập nhật trạng thái đơn hàng
export const orderStatusLogs = sqliteTable('order_status_logs', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  orderId: integer('order_id')
    .notNull()
    .references(() => orders.id, { onDelete: 'cascade' }),
  status: text('status').notNull(),
  note: text('note').default(''),
  createdAt: text('created_at').notNull(),
});

// 13. Đánh giá sản phẩm
export const reviews = sqliteTable('reviews', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  productId: integer('product_id')
    .notNull()
    .references(() => products.id),
  userId: integer('user_id')
    .notNull()
    .references(() => users.id),
  orderId: integer('order_id').references(() => orders.id),
  rating: integer('rating').notNull(), // 1 - 5
  comment: text('comment').notNull(),
  adminReply: text('admin_reply'),
  status: text('status', { enum: ['pending', 'replied'] }).notNull().default('pending'),
  isFeaturedHome: integer('is_featured_home', { mode: 'boolean' }).notNull().default(false),
  createdAt: text('created_at').notNull(),
});

// 14. Tin nhắn Chat tư vấn
export const chatMessages = sqliteTable('chat_messages', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  sessionId: text('session_id').notNull(),
  userId: integer('user_id').references(() => users.id),
  senderRole: text('sender_role', { enum: ['customer', 'shop'] }).notNull(),
  content: text('content').notNull(),
  relatedOrderCode: text('related_order_code'),
  createdAt: text('created_at').notNull(),
});

// 15. Cấu hình CMS Trang chủ & Cài đặt Hệ thống (Key-Value JSON)
export const siteConfigs = sqliteTable('site_configs', {
  key: text('key').primaryKey(), // VD: 'cms_banner', 'store_settings', 'shipping_payment'
  valueJson: text('value_json').notNull(),
  updatedAt: text('updated_at').notNull(),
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
