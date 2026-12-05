# Phân Chia Công Việc Nhóm & Ánh Xạ Màn Hình Figma

Tài liệu này quy định rõ **ai làm thư mục nào** để 2 thành viên code song song (hoặc giao cho AI code) **không bao giờ bị đụng file (merge conflict)** trên Git.

---

## 1. Nguyên Tắc "2 Làn Đường Độc Lập"

| Thành viên | Vai trò | Chỉ làm việc trong các thư mục sau | Nhánh Git khuyến nghị |
| :--- | :--- | :--- | :--- |
| **Thành viên A (Chủ repo)** | **Phụ trách ADMIN** | `src/app/admin/**`<br>`src/components/admin/**`<br>`src/actions/admin/**` | `feat/admin` (hoặc `feat/admin-<ten-module>`) |
| **Thành viên B (Bạn cùng nhóm)** | **Phụ trách USER (Storefront)** | `src/app/(user)/**`<br>`src/components/user/**`<br>`src/actions/user/**` | `feat/user` (hoặc `feat/user-<ten-module>`) |
| **Dùng chung (Đã tạo sẵn ở Base)** | **Shared Core** | `src/db/**`, `src/lib/**`, `src/types/**` | **Hạn chế sửa.** Nếu cần thêm cột DB hoặc hàm chung, báo nhau 1 câu và merge vào `main` trước. |

> **Lưu ý về file Database local (`data/nemchua36.db`):**
> Thư mục `data/` đã được đưa vào `.gitignore` để dữ liệu thử nghiệm trên máy mỗi người không ghi đè lên nhau khi `git push`. Bất cứ khi nào muốn làm mới dữ liệu mẫu chuẩn, chỉ cần chạy `npm run db:reset`.

---

## 2. Danh Sách Màn Hình Của Thành Viên B — Phần USER (`(user)`)

Toàn bộ thiết kế chuẩn nằm trong section **`UI User Đã hoàn thiện` (`389:3215`)** trên page `UI ` của Figma:

| STT | Route trong code | File chính cần code | Màn hình & Yêu cầu chính | Link Node Figma chuẩn |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `/` | `src/app/(user)/page.tsx` | **Trang chủ (6 khối):** Hero Banner, SP bán chạy, Combo & Voucher, Tinh hoa đặc sản, Đánh giá KH, Footer | [Node 140:37](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=140-37) |
| 2 | `/products` | `src/app/(user)/products/page.tsx` | **Danh sách sản phẩm:** Tìm kiếm, sắp xếp giá, lọc theo danh mục | [Node 263:36362](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=263-36362) |
| 3 | `/combos` | `src/app/(user)/combos/page.tsx` | **Combo ưu đãi:** Danh sách các gói combo tiết kiệm & quà biếu | [Node 658:5400](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=658-5400) |
| 4 | `/products/[slug]` | `src/app/(user)/products/[slug]/page.tsx` | **Chi tiết sản phẩm:** Ảnh, giá, chọn số lượng, mô tả/thành phần/bảo quản, đánh giá sao, SP liên quan | [Node 432:2272](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=432-2272) |
| 5 | *(Drawer)* | `src/components/user/cart-drawer.tsx` | **Giỏ hàng nổi:** Tăng/giảm/xóa món, thanh tiến trình Freeship mốc `170.000₫` | [Node 503:2736](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=503-2736) |
| 6 | `/checkout` | `src/app/(user)/checkout/page.tsx` | **Thanh toán COD:** Nhập địa chỉ (Guest & Member), áp mã giảm giá, ghi chú, popup Đặt hàng thành công | [Node 694:5951](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=694-5951) · [Popup 575:3942](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=575-3942) |
| 7 | `/login`, `/register` | `src/app/(user)/login/page.tsx`<br>`src/app/(user)/register/page.tsx` | **Đăng nhập / Đăng ký KH** + Menu dropdown tài khoản trên Header | [Login 517:3134](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=517-3134) · [Register 380:2866](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=380-2866) |
| 8 | `/account/orders` | `src/app/(user)/account/orders/page.tsx` | **Đơn hàng của tôi:** Lọc đơn theo trạng thái, hủy đơn khi còn *Chờ xác nhận* | [Node 648:8280](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=648-8280) |
| 9 | `/account/orders/[code]` | `src/app/(user)/account/orders/[code]/page.tsx` | **Theo dõi đơn hàng:** Timeline tiến trình giao hàng & chi tiết thanh toán | [Node 649:8760](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=649-8760) |
| 10 | `/account/reviews` | `src/app/(user)/account/reviews/page.tsx` | **Đánh giá sản phẩm:** Chấm sao, viết nhận xét cho đơn đã giao | [Node 657:7377](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=657-7377) |
| 11 | `/chat` & `/contact` | `src/app/(user)/chat/page.tsx`<br>`src/app/(user)/contact/page.tsx` | **Chat với cửa hàng** (kèm câu hỏi nhanh FAQ) & **Trang Liên hệ** | [Chat 657:8535](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=657-8535) · [Contact 522:3533](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=522-3533) |

---

## 3. Danh Sách Màn Hình Của Thành Viên A — Phần ADMIN (`admin`)

Toàn bộ thiết kế chuẩn nằm trong frame lớn **`ADMIN HOÀN THÀNH` (`396:1861`)** trên page `UI ` của Figma:

| STT | Route trong code | File chính cần code | Phân hệ & Yêu cầu chính | Link Node Figma chuẩn |
| :-: | :--- | :--- | :--- | :--- |
| 1 | `/admin/login` | `src/app/admin/login/page.tsx` | **Đăng nhập Quản trị viên** | [Node 841:12962](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=841-12962) |
| 2 | `/admin` | `src/app/admin/(dashboard)/page.tsx` | **Tổng quan Dashboard:** 4 thẻ KPI, biểu đồ cột doanh thu tuần, khách quay lại, cảnh báo tồn kho & đánh giá chờ duyệt | [Node 841:12963](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=841-12963) |
| 3 | `/admin/orders` | `src/app/admin/(dashboard)/orders/page.tsx` | **Danh sách Đơn hàng:** 6 tab trạng thái (kể cả *Đang giao*), tìm mã đơn/tên khách, lọc từ ngày – đến ngày | [Node 194:386](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=194-386) |
| 4 | `/admin/orders/[code]` | `src/app/admin/(dashboard)/orders/[code]/page.tsx` | **Chi tiết & Xử lý Đơn hàng:** Xem món, thông tin nhận hàng, lịch sử trạng thái + nút Duyệt / Giao / Hoàn thành / Hủy | [Node 309:1088](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=309-1088) · [Node 845:15500](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=845-15500) |
| 5 | `/admin/products` | `src/app/admin/(dashboard)/products/page.tsx` | **Quản lý Sản phẩm:** Lọc danh mục/trạng thái, Thêm/Sửa/Xóa/Xem chi tiết SP, upload ảnh | [List 417:2926](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=417-2926) · [Add 564:5186](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=564-5186) |
| 6 | `/admin/categories` | `src/app/admin/(dashboard)/categories/page.tsx` | **Quản lý Danh mục:** Danh sách, Thêm/Sửa/Xóa & Xem SP thuộc danh mục | [Node 681:5683](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=681-5683) · [Detail 688:6073](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=688-6073) |
| 7 | `/admin/warehouse` | `src/app/admin/(dashboard)/warehouse/page.tsx` | **Kho hàng & Lô HSD:** 3 tab (*Tổng quan kho*, *Quản lý lô sản phẩm HSD*, *Phiếu Nhập/Xuất/Điều chỉnh kho*) | [Overview 841:13049](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=841-13049) · [Batches 842:13592](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=842-13592) · [Adjust 841:13044](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=841-13044) |
| 8 | `/admin/customers` | `src/app/admin/(dashboard)/customers/page.tsx` | **Khách hàng CRM:** Thống kê Mới/Thân thiết/VIP, tìm kiếm, xem hồ sơ chi tiết lịch sử mua & đánh giá | [List 835:11334](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=835-11334) · [Detail 840:11589](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=840-11589) |
| 9 | `/admin/promotions` | `src/app/admin/(dashboard)/promotions/page.tsx` | **Khuyến mãi 3 tab:** *Mã giảm giá (Voucher)*, *Chương trình KM (Mua X tặng Y)*, *Combo ưu đãi* | [Voucher 772:9350](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=772-9350) · [Promo 761:6264](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=761-6264) · [Combo 733:7029](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=733-7029) |
| 10 | `/admin/reviews` | `src/app/admin/(dashboard)/reviews/page.tsx` | **Quản lý Đánh giá:** Lọc chờ xử lý / đã phản hồi, xem chi tiết & gửi phản hồi của cửa hàng | [List 749:6137](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=749-6137) · [Reply 752:6182](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=752-6182) |
| 11 | `/admin/reports` | `src/app/admin/(dashboard)/reports/page.tsx` | **Báo cáo & Thống kê:** 2 tab (*Báo cáo kinh doanh*, *Hàng hóa & Khách hàng*) + Xuất CSV | [Sales 809:9577](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=809-9577) · [Items 809:9680](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=809-9680) |
| 12 | `/admin/website` | `src/app/admin/(dashboard)/website/page.tsx` | **Quản trị Nội dung Website (CMS):** Bật/tắt & chỉnh sửa 6 khối hiển thị ngoài Trang chủ | [Overview 841:12146](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=841-12146) |
| 13 | `/admin/settings` | `src/app/admin/(dashboard)/settings/page.tsx` | **Cài đặt hệ thống:** 2 tab (*Cấu hình chung*, *Thanh toán COD & Giao hàng*) | [General 840:11746](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=840-11746) · [Payment 841:11837](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=841-11837) |
