import bcrypt from 'bcryptjs';
import { db } from './index';
import {
  categories,
  chatMessages,
  comboItems,
  combos,
  inventoryBatches,
  inventoryTransactions,
  orderItems,
  orders,
  orderStatusLogs,
  products,
  promotions,
  reviews,
  siteConfigs,
  users,
  vouchers,
} from './schema';

async function seed() {
  console.log('🌱 Đang khởi tạo dữ liệu mẫu Nem Chua 36...');

  const existingUsers = await db.select().from(users);
  if (existingUsers.length > 0) {
    console.log('ℹ️ Cơ sở dữ liệu đã có dữ liệu. Nếu muốn làm mới từ đầu, hãy chạy: npm run db:reset');
    return;
  }

  const defaultPassHash = await bcrypt.hash('123456', 10);

  // 1. Seed Users (1 Admin + 4 Khách hàng)
  const insertedUsers = await db
    .insert(users)
    .values([
      {
        code: 'ADMIN01',
        fullName: 'Quản trị viên Nem Chua 36',
        email: 'admin@nemchua36.vn',
        phone: '0987654321',
        passwordHash: defaultPassHash,
        address: 'Số 36 Đường Lê Lợi, P. Điện Biên, TP. Thanh Hóa',
        role: 'admin',
        tier: 'vip',
        createdAt: '2026-10-01T08:00:00.000Z',
      },
      {
        code: 'KH001',
        fullName: 'Nguyễn Minh Anh',
        email: 'minhanh@gmail.com',
        phone: '0972345218',
        passwordHash: defaultPassHash,
        address: 'Phường Đông Hương, TP. Thanh Hóa',
        role: 'customer',
        tier: 'loyal',
        createdAt: '2026-10-15T09:30:00.000Z',
      },
      {
        code: 'KH002',
        fullName: 'Trần Hoàng Long',
        email: 'hoanglong@gmail.com',
        phone: '0912888536',
        passwordHash: defaultPassHash,
        address: 'LK19-15, KĐT Văn Khê, Q. Hà Đông, Hà Nội',
        role: 'customer',
        tier: 'vip',
        createdAt: '2026-09-20T14:15:00.000Z',
      },
      {
        code: 'KH003',
        fullName: 'Lê Thị Thu Hà',
        email: 'thuha@gmail.com',
        phone: '0868123712',
        passwordHash: defaultPassHash,
        address: '125 Cầu Giấy, Hà Nội',
        role: 'customer',
        tier: 'loyal',
        createdAt: '2026-11-02T10:00:00.000Z',
      },
      {
        code: 'KH004',
        fullName: 'Nguyễn Văn A',
        email: 'nguyenvana@gmail.com',
        phone: '0924678234',
        passwordHash: defaultPassHash,
        address: 'Số 3, Ngõ 247, Phường Xuân Phương, TP. Hà Nội',
        role: 'customer',
        tier: 'new',
        createdAt: '2026-11-25T16:45:00.000Z',
      },
    ])
    .returning();

  // 2. Seed Categories
  const insertedCats = await db
    .insert(categories)
    .values([
      {
        code: 'DM001',
        name: 'Ăn liền',
        slug: 'an-lien',
        description: 'Nem chua lên men tự nhiên dùng trực tiếp, tiện lợi cho bữa ăn và tiếp khách.',
      },
      {
        code: 'DM002',
        name: 'Chế biến',
        slug: 'che-bien',
        description: 'Các món nem nướng, nem rán và mắm tép cần nướng/chiên nóng trước khi thưởng thức.',
      },
      {
        code: 'DM003',
        name: 'Đặc sản quà biếu',
        slug: 'dac-san-qua-bieu',
        description: 'Tinh hoa quà quê xứ Thanh đóng gói trang trọng: bánh gai, chè lam, chả tôm.',
      },
    ])
    .returning();

  const [catInstant, catCook, catGift] = insertedCats;

  // 3. Seed Products
  const now = '2026-12-01T08:00:00.000Z';
  const insertedProducts = await db
    .insert(products)
    .values([
      {
        code: 'NC001',
        categoryId: catInstant.id,
        name: 'Nem chua dài truyền thống',
        slug: 'nem-chua-dai-truyen-thong',
        price: 30000,
        originalPrice: 35000,
        unit: 'Cọc',
        weightSpec: '10 chiếc / cọc (300g)',
        stock: 420,
        minStock: 100,
        soldCount: 1240,
        ratingAvg: '4.9',
        description:
          'Nem chua Thanh Hóa chính gốc gói lá chuối tươi, thịt nạc thăn giã nhuyễn trộn bì lợn thái sợi giòn sần sật, tỏi ớt và lá đinh lăng dậy mùi thơm.',
        ingredients: 'Thịt nạc mông lợn tươi 70%, bì lợn 20%, thính gạo rang, tỏi, ớt hiểm, tiêu Bắc, lá đinh lăng.',
        storageGuide: 'Bảo quản ngăn mát tủ lạnh 3–5°C dùng ngon nhất trong 5–7 ngày.',
        usageGuide: 'Bóc lớp lá chuối, chấm tương ớt Thanh Hóa ăn trực tiếp.',
        shelfLifeDays: 7,
        imageUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
        isBestSeller: true,
        isSpecialty: false,
        status: 'active',
        createdAt: now,
        updatedAt: now,
      },
      {
        code: 'NC002',
        categoryId: catInstant.id,
        name: 'Nem cối xứ Thanh',
        slug: 'nem-coi-xu-thanh',
        price: 27000,
        originalPrice: 40000,
        unit: 'Cây',
        weightSpec: '250g / cây lớn',
        stock: 286,
        minStock: 80,
        soldCount: 680,
        ratingAvg: '4.8',
        description:
          'Quả nem cỡ lớn thái khoanh tròn bày mâm cỗ hoặc lai rai cuối tuần cực bắt vị, giữ trọn độ ngọt tự nhiên của thịt lên men.',
        ingredients: 'Thịt nạc tươi, bì giòn thái chỉ, thính gạo nếp cái hoa vàng, lá ổi non, tỏi ớt.',
        storageGuide: 'Ngăn mát tủ lạnh 3–5°C tối đa 7 ngày.',
        usageGuide: 'Thái lát dày 1cm, ăn kèm tỏi tươi và tương ớt.',
        shelfLifeDays: 7,
        imageUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80',
        isBestSeller: true,
        isSpecialty: false,
        status: 'active',
        createdAt: now,
        updatedAt: now,
      },
      {
        code: 'NC003',
        categoryId: catInstant.id,
        name: 'Nem vuông lá ổi',
        slug: 'nem-vuong-la-oi',
        price: 45000,
        originalPrice: 50000,
        unit: 'Hộp',
        weightSpec: '10 quả vuông / hộp',
        stock: 190,
        minStock: 60,
        soldCount: 520,
        ratingAvg: '4.8',
        description:
          'Nem gói vuông vắn lịch sự kèm lá ổi non chát dịu quyện vị chua thanh, rất hợp đóng hộp biếu tặng.',
        ingredients: 'Thịt lợn sạch, bì lợn, thính gạo, lá ổi non, gia vị gia truyền.',
        storageGuide: 'Ngăn mát tủ lạnh 5–7 ngày.',
        usageGuide: 'Dùng ngay khi nem vừa chín tới.',
        shelfLifeDays: 7,
        imageUrl: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80',
        isBestSeller: true,
        isSpecialty: false,
        status: 'active',
        createdAt: now,
        updatedAt: now,
      },
      {
        code: 'NC004',
        categoryId: catInstant.id,
        name: 'Nem thính truyền thống',
        slug: 'nem-thinh-truyen-thong',
        price: 25000,
        originalPrice: 30000,
        unit: 'Gói',
        weightSpec: '200g / gói kèm lá sung',
        stock: 140,
        minStock: 50,
        soldCount: 410,
        ratingAvg: '4.8',
        description:
          'Bì và thịt thái mỏng bóp thính gạo rang vàng ươm thơm lừng, cuốn lá sung chấm nước mắm chua ngọt.',
        ingredients: 'Thịt ba chỉ luộc chín tới, bì lợn, thính gạo rang, lá chanh thái chỉ.',
        storageGuide: 'Bảo quản mát 3–5 ngày.',
        usageGuide: 'Cuốn cùng lá sung, đinh lăng và chấm tương ớt hoặc mắm tỏi.',
        shelfLifeDays: 5,
        imageUrl: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80',
        isBestSeller: true,
        isSpecialty: false,
        status: 'active',
        createdAt: now,
        updatedAt: now,
      },
      {
        code: 'NC005',
        categoryId: catCook.id,
        name: 'Nem nướng Thọ Xuân',
        slug: 'nem-nuong-tho-xuan',
        price: 30000,
        originalPrice: 35000,
        unit: 'Gói',
        weightSpec: '500g / gói hút chân không',
        stock: 96,
        minStock: 100,
        soldCount: 316,
        ratingAvg: '4.9',
        description:
          'Đặc sản tiến vua vùng Thọ Xuân: thịt thái con chì ướp mắm cốt và tiêu rừng gói lá chuối, nướng than hoa hay nồi chiên không dầu đều thơm nức.',
        ingredients: 'Thịt vai giòn thái hạt lựu, bì lợn, tỏi, tiêu hạt, lá ổi, lá chuối.',
        storageGuide: 'Ngăn mát 10 ngày hoặc ngăn đông 30 ngày.',
        usageGuide: 'Nướng cả lá chuối ở 180°C trong 15 phút cho xém thơm.',
        shelfLifeDays: 10,
        imageUrl: 'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?auto=format&fit=crop&w=800&q=80',
        isBestSeller: false,
        isSpecialty: true,
        status: 'active',
        createdAt: now,
        updatedAt: now,
      },
      {
        code: 'NC006',
        categoryId: catGift.id,
        name: 'Chả tôm Thanh Hóa',
        slug: 'cha-tom-thanh-hoa',
        price: 95000,
        originalPrice: 120000,
        unit: 'Hộp',
        weightSpec: '500g / hộp',
        stock: 85,
        minStock: 40,
        soldCount: 245,
        ratingAvg: '4.9',
        description:
          'Tôm biển Sầm Sơn giã tay quyện thịt ba chỉ và gấc đỏ tự nhiên, gói bánh phở nướng thơm phức ăn kèm rau sống dưa góp.',
        ingredients: 'Tôm tươi Sầm Sơn, thịt ba chỉ, bánh phở, gấc chín, hành khô.',
        storageGuide: 'Ngăn đông -18°C trong 30 ngày.',
        usageGuide: 'Làm nóng bằng nồi chiên không dầu 8–10 phút ở 180°C.',
        shelfLifeDays: 30,
        imageUrl: 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=800&q=80',
        isBestSeller: false,
        isSpecialty: true,
        status: 'active',
        createdAt: now,
        updatedAt: now,
      },
      {
        code: 'NC007',
        categoryId: catGift.id,
        name: 'Bánh gai Tứ Trụ',
        slug: 'banh-gai-tu-tru',
        price: 55000,
        originalPrice: 65000,
        unit: 'Gói',
        weightSpec: '5 chiếc / gói',
        stock: 150,
        minStock: 50,
        soldCount: 390,
        ratingAvg: '4.8',
        description:
          'Vỏ bánh dẻo thơm lá gai mật mía, nhân đậu xanh dừa sợi và dầu chuối dịu nhẹ chuẩn làng nghề Tứ Trụ.',
        ingredients: 'Bột nếp nương, lá gai, mật mía, đậu xanh đãi vỏ, cùi dừa, vừng trắng.',
        storageGuide: 'Nơi thoáng mát 4–5 ngày, ngăn mát 10 ngày.',
        usageGuide: 'Ăn trực tiếp cùng trà nóng.',
        shelfLifeDays: 6,
        imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
        isBestSeller: false,
        isSpecialty: true,
        status: 'active',
        createdAt: now,
        updatedAt: now,
      },
      {
        code: 'NC008',
        categoryId: catCook.id,
        name: 'Mắm tép Ba Làng Thanh Hóa',
        slug: 'mam-tep-ba-lang-thanh-hoa',
        price: 75000,
        originalPrice: 100000,
        unit: 'Hũ',
        weightSpec: '300g / hũ thủy tinh',
        stock: 110,
        minStock: 30,
        soldCount: 290,
        ratingAvg: '4.9',
        description:
          'Mắm tép biển Ba Làng ủ chín đỏ au, chưng thịt ba chỉ ăn kèm cơm nóng hoặc chấm thịt luộc dậy vị quê hương.',
        ingredients: 'Moi biển tươi Ba Làng, muối hạt ủ chượp 12 tháng, thính gạo.',
        storageGuide: 'Đậy kín nắp nơi khô ráo, hạn dùng 6 tháng.',
        usageGuide: 'Phi thơm hành tỏi sả ớt rồi đảo cùng thịt băm.',
        shelfLifeDays: 180,
        imageUrl: 'https://images.unsplash.com/photo-1476718406336-bb5a9690ee2a?auto=format&fit=crop&w=800&q=80',
        isBestSeller: false,
        isSpecialty: true,
        status: 'active',
        createdAt: now,
        updatedAt: now,
      },
      {
        code: 'NC009',
        categoryId: catGift.id,
        name: 'Chè lam Phủ Quảng',
        slug: 'che-lam-phu-quang',
        price: 45000,
        originalPrice: 60000,
        unit: 'Gói',
        weightSpec: '250g / gói',
        stock: 135,
        minStock: 40,
        soldCount: 215,
        ratingAvg: '4.8',
        description:
          'Chè lam giòn tan mà dẻo bùi vị lạc rang, cay ấm gừng tươi vùng Vĩnh Lộc – món quà trà chiều thanh tao.',
        ingredients: 'Bột bỏng nếp, mật mía, đường phèn, gừng già, lạc nhân rang.',
        storageGuide: 'Bảo quản nơi khô thoáng 30 ngày.',
        usageGuide: 'Thưởng thức cùng trà xanh nóng.',
        shelfLifeDays: 30,
        imageUrl: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=800&q=80',
        isBestSeller: false,
        isSpecialty: true,
        status: 'active',
        createdAt: now,
        updatedAt: now,
      },
    ])
    .returning();

  const [pDai, pCoi, pVuong, , pNuong] = insertedProducts;

  // 4. Seed Combos & Combo Items
  const insertedCombos = await db
    .insert(combos)
    .values([
      {
        code: 'CB001',
        name: 'Combo Thử Vị',
        slug: 'combo-thu-vi',
        servingNote: '1–2 người',
        description: 'Gồm 1 cọc nem dài truyền thống + 1 hộp nem vuông lá ổi tiện thử hương vị.',
        comboPrice: 68000,
        originalPrice: 75000,
        imageUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
        status: 'active',
      },
      {
        code: 'CB002',
        name: 'Combo Đủ Vị Xứ Thanh',
        slug: 'combo-du-vi-xu-thanh',
        servingNote: '3–4 người',
        description: 'Kết hợp 1 cọc Nem dài + 1 cây Nem cối + 1 hộp Nem vuông trọn vị tiệc nhẹ.',
        comboPrice: 99000,
        originalPrice: 120000,
        imageUrl: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80',
        status: 'active',
      },
      {
        code: 'CB003',
        name: 'Combo Đại Gia Đình',
        slug: 'combo-dai-gia-dinh',
        servingNote: '5–8 người / Quà biếu',
        description: '3 cọc Nem dài + 2 cây Nem cối + 1 hộp Nem vuông đóng giỏ quà sang trọng.',
        comboPrice: 180000,
        originalPrice: 200000,
        imageUrl: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80',
        status: 'active',
      },
    ])
    .returning();

  await db.insert(comboItems).values([
    { comboId: insertedCombos[0].id, productId: pDai.id, quantity: 1 },
    { comboId: insertedCombos[0].id, productId: pVuong.id, quantity: 1 },
    { comboId: insertedCombos[1].id, productId: pDai.id, quantity: 1 },
    { comboId: insertedCombos[1].id, productId: pCoi.id, quantity: 1 },
    { comboId: insertedCombos[1].id, productId: pVuong.id, quantity: 1 },
    { comboId: insertedCombos[2].id, productId: pDai.id, quantity: 3 },
    { comboId: insertedCombos[2].id, productId: pCoi.id, quantity: 2 },
    { comboId: insertedCombos[2].id, productId: pVuong.id, quantity: 1 },
  ]);

  // 5. Seed Inventory Batches & Transactions
  const insertedBatches = await db
    .insert(inventoryBatches)
    .values([
      {
        batchCode: 'NC36-2612A',
        productId: pDai.id,
        quantityInitial: 500,
        quantityRemaining: 420,
        importPrice: 19000,
        importedAt: '2026-12-03',
        expiryDate: '2026-12-12',
        status: 'good',
      },
      {
        batchCode: 'NC36-2612B',
        productId: pCoi.id,
        quantityInitial: 300,
        quantityRemaining: 286,
        importPrice: 17000,
        importedAt: '2026-12-04',
        expiryDate: '2026-12-13',
        status: 'good',
      },
      {
        batchCode: 'NCLO-2612',
        productId: pVuong.id,
        quantityInitial: 220,
        quantityRemaining: 190,
        importPrice: 28000,
        importedAt: '2026-12-02',
        expiryDate: '2026-12-09',
        status: 'expiring_soon',
      },
      {
        batchCode: 'NNTX-2611',
        productId: pNuong.id,
        quantityInitial: 150,
        quantityRemaining: 96,
        importPrice: 20000,
        importedAt: '2026-11-29',
        expiryDate: '2026-12-08',
        status: 'expiring_soon',
      },
    ])
    .returning();

  await db.insert(inventoryTransactions).values([
    {
      batchId: insertedBatches[0].id,
      productId: pDai.id,
      type: 'import',
      quantityChange: 500,
      note: 'Nhập lô nem mới ra lò buổi sáng',
      createdAt: '2026-12-03T07:30:00.000Z',
    },
    {
      batchId: insertedBatches[0].id,
      productId: pDai.id,
      type: 'export',
      quantityChange: -80,
      note: 'Xuất bán các đơn lẻ trực tuyến',
      createdAt: '2026-12-04T15:20:00.000Z',
    },
  ]);

  // 6. Seed Vouchers & Promotions
  await db.insert(vouchers).values([
    {
      code: 'NEMCHUA36',
      discountType: 'fixed',
      discountValue: 10000,
      minOrderValue: 100000,
      startDate: '2026-11-01',
      endDate: '2027-01-31',
      usageLimit: 500,
      usedCount: 42,
      status: 'active',
    },
    {
      code: 'NC36NEW',
      discountType: 'percent',
      discountValue: 10,
      minOrderValue: 0,
      startDate: '2026-11-01',
      endDate: '2027-01-31',
      usageLimit: 1000,
      usedCount: 118,
      status: 'active',
    },
    {
      code: 'GIAM50K',
      discountType: 'fixed',
      discountValue: 50000,
      minOrderValue: 300000,
      startDate: '2026-12-01',
      endDate: '2026-12-31',
      usageLimit: 200,
      usedCount: 19,
      status: 'active',
    },
    {
      code: 'NEM10',
      discountType: 'percent',
      discountValue: 10,
      minOrderValue: 200000,
      startDate: '2026-12-20',
      endDate: '2027-01-15',
      usageLimit: 300,
      usedCount: 0,
      status: 'upcoming',
    },
  ]);

  await db.insert(promotions).values([
    {
      name: 'Mua 10 tặng 1',
      description: 'Mua 10 cọc nem chua dài truyền thống tặng thêm 1 cọc cùng loại.',
      promoType: 'buy_x_get_y',
      productId: pDai.id,
      buyQty: 10,
      giftQty: 1,
      startDate: '2026-12-01',
      endDate: '2026-12-31',
      status: 'active',
    },
    {
      name: 'Ưu đãi cuối tuần',
      description: 'Giảm ngay 15.000₫ khi đặt các món đặc sản từ 150.000₫ dịp T7 – CN.',
      promoType: 'order_discount',
      productId: null,
      buyQty: 1,
      giftQty: 0,
      startDate: '2026-12-05',
      endDate: '2026-12-31',
      status: 'active',
    },
  ]);

  // 7. Seed Orders, Items & Status Logs
  const insertedOrders = await db
    .insert(orders)
    .values([
      {
        orderCode: 'NC000111',
        userId: insertedUsers[4].id,
        receiverName: 'Nguyễn Văn A',
        receiverPhone: '0924678234',
        shippingAddress: 'Số 3, Ngõ 247, Phường Xuân Phương, TP. Hà Nội',
        note: 'Giao giờ hành chính, gọi trước 15 phút',
        subtotal: 57000,
        shippingFee: 30000,
        discountAmount: 0,
        totalAmount: 87000,
        voucherCode: null,
        paymentMethod: 'COD',
        paymentStatus: 'unpaid',
        orderStatus: 'pending',
        createdAt: '2026-12-05T08:30:00.000Z',
      },
      {
        orderCode: 'NC000138',
        userId: insertedUsers[1].id,
        receiverName: 'Nguyễn Minh Anh',
        receiverPhone: '0972345218',
        shippingAddress: 'Phường Đông Hương, TP. Thanh Hóa',
        note: 'Chọn nem chín vừa để ăn ngay tối nay',
        subtotal: 210000,
        shippingFee: 0,
        discountAmount: 10000,
        totalAmount: 200000,
        voucherCode: 'NEMCHUA36',
        paymentMethod: 'COD',
        paymentStatus: 'unpaid',
        orderStatus: 'shipping',
        createdAt: '2026-12-04T14:05:00.000Z',
      },
      {
        orderCode: 'NC000125',
        userId: insertedUsers[1].id,
        receiverName: 'Nguyễn Minh Anh',
        receiverPhone: '0972345218',
        shippingAddress: 'Phường Đông Hương, TP. Thanh Hóa',
        note: '',
        subtotal: 180000,
        shippingFee: 0,
        discountAmount: 0,
        totalAmount: 180000,
        voucherCode: null,
        paymentMethod: 'COD',
        paymentStatus: 'paid',
        orderStatus: 'delivered',
        createdAt: '2026-11-28T10:20:00.000Z',
      },
      {
        orderCode: 'NC000129',
        userId: insertedUsers[2].id,
        receiverName: 'Trần Hoàng Long',
        receiverPhone: '0912888536',
        shippingAddress: 'LK19-15, KĐT Văn Khê, Q. Hà Đông, Hà Nội',
        note: 'Đóng thùng xốp đá lạnh gửi ra Hà Nội',
        subtotal: 300000,
        shippingFee: 0,
        discountAmount: 50000,
        totalAmount: 250000,
        voucherCode: 'GIAM50K',
        paymentMethod: 'COD',
        paymentStatus: 'unpaid',
        orderStatus: 'processing',
        createdAt: '2026-12-05T07:15:00.000Z',
      },
      {
        orderCode: 'NC000109',
        userId: insertedUsers[3].id,
        receiverName: 'Lê Thị Thu Hà',
        receiverPhone: '0868123712',
        shippingAddress: '125 Cầu Giấy, Hà Nội',
        note: 'Khách đổi lịch nhận sang tuần sau',
        subtotal: 90000,
        shippingFee: 30000,
        discountAmount: 0,
        totalAmount: 120000,
        voucherCode: null,
        paymentMethod: 'COD',
        paymentStatus: 'unpaid',
        orderStatus: 'cancelled',
        createdAt: '2026-11-25T19:00:00.000Z',
      },
    ])
    .returning();

  await db.insert(orderItems).values([
    {
      orderId: insertedOrders[0].id,
      productId: pDai.id,
      itemName: 'Nem chua dài truyền thống',
      unitPrice: 30000,
      quantity: 1,
      lineTotal: 30000,
    },
    {
      orderId: insertedOrders[0].id,
      productId: pCoi.id,
      itemName: 'Nem cối xứ Thanh',
      unitPrice: 27000,
      quantity: 1,
      lineTotal: 27000,
    },
    {
      orderId: insertedOrders[1].id,
      productId: pDai.id,
      itemName: 'Nem chua dài truyền thống',
      unitPrice: 30000,
      quantity: 2,
      lineTotal: 60000,
    },
    {
      orderId: insertedOrders[1].id,
      productId: pNuong.id,
      itemName: 'Nem nướng Thọ Xuân',
      unitPrice: 30000,
      quantity: 1,
      lineTotal: 30000,
    },
    {
      orderId: insertedOrders[1].id,
      comboId: insertedCombos[2].id,
      itemName: 'Combo Đại Gia Đình (Ưu đãi)',
      unitPrice: 120000,
      quantity: 1,
      lineTotal: 120000,
    },
    {
      orderId: insertedOrders[2].id,
      comboId: insertedCombos[2].id,
      itemName: 'Combo Đại Gia Đình',
      unitPrice: 180000,
      quantity: 1,
      lineTotal: 180000,
    },
    {
      orderId: insertedOrders[3].id,
      productId: pDai.id,
      itemName: 'Nem chua dài truyền thống',
      unitPrice: 30000,
      quantity: 10,
      lineTotal: 300000,
    },
    {
      orderId: insertedOrders[4].id,
      productId: pVuong.id,
      itemName: 'Nem vuông lá ổi',
      unitPrice: 45000,
      quantity: 2,
      lineTotal: 90000,
    },
  ]);

  await db.insert(orderStatusLogs).values([
    {
      orderId: insertedOrders[0].id,
      status: 'pending',
      note: 'Khách hàng tạo đơn hàng mới',
      createdAt: '2026-12-05T08:30:00.000Z',
    },
    {
      orderId: insertedOrders[1].id,
      status: 'pending',
      note: 'Khách hàng đặt đơn trực tuyến',
      createdAt: '2026-12-04T14:05:00.000Z',
    },
    {
      orderId: insertedOrders[1].id,
      status: 'processing',
      note: 'Cửa hàng đã xác nhận và đóng gói lạnh',
      createdAt: '2026-12-04T15:00:00.000Z',
    },
    {
      orderId: insertedOrders[1].id,
      status: 'shipping',
      note: 'Đang trên đường giao tới Phường Đông Hương',
      createdAt: '2026-12-05T07:30:00.000Z',
    },
    {
      orderId: insertedOrders[2].id,
      status: 'delivered',
      note: 'Giao thành công & đã thu tiền COD',
      createdAt: '2026-11-29T11:00:00.000Z',
    },
  ]);

  // 8. Seed Reviews
  await db.insert(reviews).values([
    {
      productId: pDai.id,
      userId: insertedUsers[1].id,
      orderId: insertedOrders[2].id,
      rating: 5,
      comment:
        'Nem rất ngon, vị chua vừa, giòn dai sần sật, đóng gói lá chuối tươi sạch sẽ. Sẽ ủng hộ cửa hàng dài dài!',
      adminReply: 'Nem Chua 36 cảm ơn chị Minh Anh đã tin tưởng ủng hộ đặc sản quê mình ạ!',
      status: 'replied',
      isFeaturedHome: true,
      createdAt: '2026-11-30T09:00:00.000Z',
    },
    {
      productId: pNuong.id,
      userId: insertedUsers[2].id,
      orderId: null,
      rating: 5,
      comment: 'Đúng chuẩn nem Thanh Hóa, giao ra Hà Nội nhanh và vẫn giữ lạnh rất tốt.',
      adminReply: 'Dạ cảm ơn anh Long nhiều ạ!',
      status: 'replied',
      isFeaturedHome: true,
      createdAt: '2026-12-01T14:20:00.000Z',
    },
    {
      productId: pVuong.id,
      userId: insertedUsers[3].id,
      orderId: null,
      rating: 4,
      comment: 'Mua combo rất tiện và tiết kiệm, gia đình ai cũng khen ngon. Mong shop giao sớm hơn buổi sáng.',
      adminReply: null,
      status: 'pending',
      isFeaturedHome: true,
      createdAt: '2026-12-03T18:10:00.000Z',
    },
  ]);

  // 9. Seed Sample Chat & CMS Configs
  await db.insert(chatMessages).values([
    {
      sessionId: 'demo-minhanh',
      userId: insertedUsers[1].id,
      senderRole: 'customer',
      content: 'Chào shop ạ! Nem chua dài truyền thống bên mình hôm nay còn mẻ mới không ạ?',
      relatedOrderCode: 'NC000138',
      createdAt: '2026-12-05T10:08:00.000Z',
    },
    {
      sessionId: 'demo-minhanh',
      userId: insertedUsers[1].id,
      senderRole: 'shop',
      content:
        'Dạ chào bạn! Nem chua dài bên mình vừa ra mẻ mới sáng nay, giòn thơm chuẩn vị ạ. Đơn từ 170.000₫ được miễn phí giao hàng tận nơi nhé!',
      relatedOrderCode: 'NC000138',
      createdAt: '2026-12-05T10:10:00.000Z',
    },
  ]);

  await db.insert(siteConfigs).values([
    {
      key: 'cms_home_blocks',
      valueJson: JSON.stringify({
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
      }),
      updatedAt: now,
    },
    {
      key: 'store_settings',
      valueJson: JSON.stringify({
        storeName: 'Nem Chua 36',
        tagline: 'Hương vị xứ Thanh',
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
      }),
      updatedAt: now,
    },
  ]);

  console.log('✅ Đã khởi tạo thành công toàn bộ dữ liệu mẫu Nem Chua 36!');
}

seed().catch((err) => {
  console.error('❌ Lỗi khi seed dữ liệu:', err);
  process.exit(1);
});
