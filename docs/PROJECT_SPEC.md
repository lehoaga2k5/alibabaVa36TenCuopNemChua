# Đặc Tả Kỹ Thuật & Nghiệp Vụ Dự Án: Nem Chua 36

> **Link Figma gốc:** https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud

---

## 1. Tổng Quan Nghiệp Vụ

**Nem Chua 36** là nền tảng thương mại điện tử **B2C** chuyên bán trực tuyến nem chua và các đặc sản xứ Thanh. Hệ thống giải quyết hai bài toán cốt lõi:
1. **Phía Khách hàng (Storefront):** Khám phá sản phẩm/combo biếu tặng rõ ràng về thành phần – hạn dùng – bảo quản, giỏ hàng tự tính mốc miễn phí vận chuyển (`170.000₫`), đặt hàng nhanh (cả khách vãng lai lẫn thành viên), thanh toán COD, theo dõi tiến trình đơn và chat tư vấn.
2. **Phía Chủ cửa hàng (Admin Portal):** Quản trị tập trung đơn hàng, sản phẩm, danh mục, khách hàng, đánh giá, khuyến mãi 3 tầng (Voucher / Mua X tặng Y / Combo), CMS 6 khối trang chủ và đặc biệt là **Quản lý Kho theo Lô & Hạn sử dụng (FEFO – lô hết hạn trước xuất trước)**.

| Giao diện Trang chủ User | Giao diện Thanh toán User |
| :---: | :---: |
| ![Trang chủ User](./previews/user-home.png) | ![Thanh toán User](./previews/user-checkout.png) |

| Giao diện Admin Tổng quan | Giao diện Admin Đơn hàng |
| :---: | :---: |
| ![Admin Dashboard](./previews/admin-dashboard.png) | ![Admin Orders](./previews/admin-orders.png) |

---

## 2. Kiến Trúc Công Nghệ

Dự án sử dụng mô hình **Monolith Full-stack hiện đại** trong một repository duy nhất để cả 2 thành viên cùng dùng chung Database Schema & TypeScript Types mà không cần chạy 2 server rời hay cài đặt hệ quản trị CSDL nặng máy:

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript
- **Styling & Icons:** Tailwind CSS v4 + `lucide-react` + Google Font `Be Vietnam Pro`
- **Database:** SQLite cục bộ (`data/nemchua36.db`) thông qua **Drizzle ORM** + `@libsql/client`
- **Authentication:** JWT HTTP-only Cookie (`jose` + `bcryptjs`)
- **Upload file:** Lưu trực tiếp vào `public/uploads/` trên máy local

---

## 3. Quy Tắc Nghiệp Vụ Chuẩn Hóa (Business Rules)

1. **Khách đặt hàng (BR05):** Hỗ trợ **cả Guest Checkout** (chỉ cần nhập Họ tên, SĐT, Địa chỉ) và **Member Checkout** (tự điền thông tin tài khoản, lưu vào mục *Đơn hàng của tôi*).
2. **Phí vận chuyển (BR07):** Mặc định **`30.000₫`**. Tự động **Miễn phí vận chuyển (`0₫`)** khi tạm tính giỏ hàng đạt từ **`170.000₫`** trở lên.
3. **Thanh toán (BR08):** Thanh toán khi nhận hàng (**COD**). Admin có quyền xác nhận trạng thái *Đã thu tiền* trong chi tiết đơn.
4. **Vòng đời đơn hàng (BR09):** Chuẩn hóa 5 trạng thái đồng bộ giữa User và Admin:
   - `pending` — **Chờ xác nhận** *(Khách được phép tự hủy ở bước này)*
   - `processing` — **Đang xử lý** *(Đã xác nhận & đang chuẩn bị hàng)*
   - `shipping` — **Đang giao**
   - `delivered` — **Đã giao**
   - `cancelled` — **Đã hủy**
5. **Tồn kho & Hạn sử dụng thực phẩm (BR03 & BR12):**
   - Mỗi sản phẩm có thể nhập nhiều **Lô hàng (`inventory_batches`)** với `Mã lô`, `Ngày nhập` và `Hạn sử dụng`.
   - Khi xuất kho giao đơn, ưu tiên trừ tồn từ lô còn hạn có **ngày hết hạn gần nhất trước (FEFO)**.
   - Cảnh báo lô **Sắp hết hạn** khi hạn dùng còn ≤ 15 ngày.
6. **Khuyến mãi 3 tầng (BR10):**
   - **Voucher (`vouchers`):** Giảm số tiền cố định (`fixed`) hoặc phần trăm (`percent`) khi đạt giá trị đơn tối thiểu và còn hạn.
   - **Chương trình khuyến mãi (`promotions`):** Mua X tặng Y hoặc giảm trực tiếp theo sản phẩm.
   - **Combo ưu đãi (`combos`):** Gom nhiều sản phẩm lẻ thành gói giá ưu đãi hơn mua lẻ.
7. **Phân hạng khách hàng tự động:**
   - **Khách mới (`new`):** Mới đăng ký hoặc dưới 2 đơn thành công.
   - **Khách thân thiết (`loyal`):** Từ 2 đơn thành công hoặc tổng chi tiêu ≥ `400.000₫`.
   - **Khách VIP (`vip`):** Từ 6 đơn thành công hoặc tổng chi tiêu ≥ `1.500.000₫`.

---

## 4. Hệ Màu & Typography Chuẩn Thiết Kế (Design Tokens)

- **Font chữ:** `Be Vietnam Pro` (Weights: `400`, `500`, `600`, `700`)
- **Màu thương hiệu:**
  - `brand-primary`: `#1A5221` (Hover: `#174626`, Focus: `#368A4C`, Soft: `#BED5BF`)
  - `brand-secondary`: `#6D4C2E` (Accent vàng đồng: `#E2BA79`, Nền kem ấm Storefront: `#FAF6F0`)
- **Màu trạng thái:**
  - `success`: `#0EA300` / nền `#CFEDCC`
  - `warning`: `#FBD102` / nền `#FEF6CC`
  - `info`: `#668CFF` / nền `#E0E8FF`
  - `danger`: `#FF3333` & `#A50302` / nền `#FFD6D6`

---

## 5. Các Lỗi Trên File Figma Cần Tránh Copy Nguyên Xi Khi Code

1. **Màn Admin Đơn hàng (`194:386`):** Trên Figma cột 1 ghi nhầm là *"Mã khách hàng"* — trong code phải hiển thị là **`Mã đơn hàng`** (`#NC36-...`), bổ sung đủ cột **`Ngày đặt`**, **`Trạng thái`** (có thêm tab *Đang giao*) và **`Thao tác`**.
2. **Màn Admin Chi tiết đơn (`309:1088`):** Trên Figma bị thiếu nút bấm duyệt đơn — trong code phải có cụm nút chuyển trạng thái (*Xác nhận đơn*, *Giao hàng*, *Hoàn tất & Đã thu tiền*, *Hủy đơn*).
3. **Màn Admin Sản phẩm (`417:2926`):** Bỏ qua các chữ nháp `????`, `egfyui...` trên Figma; luôn lấy dữ liệu sạch từ `src/db/seed.ts`.
4. **Các trang không thuộc dự án trên Figma:** Tuyệt đối bỏ qua page `Wireframe Game`, frame `Hero app tập thể dục`, section `Nháp - Guest` và section `UI ADMIN` cũ.
