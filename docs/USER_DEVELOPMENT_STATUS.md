# Trạng thái phát triển phân hệ USER — Nem Chua 36

Cập nhật: 12/12/2026 · Nhánh: `TuanDayNe` · Figma: file `8q9jQcZr26RhTxDGpKMb1D`, section "UI User Đã hoàn thiện" (389:3215)

Tài liệu này ghi lại phần USER đã làm, cách nó nối với database và phần ADMIN, chỗ nào khác Figma và vì sao, đã kiểm tra những gì, và các việc cần bàn với bạn làm ADMIN.

---

## 1. Phạm vi file

Phần USER chỉ sửa trong:

- `src/app/(user)/` — các trang
- `src/components/user/` — giao diện
- `src/actions/user/` — Server Actions và hàm đọc dữ liệu
- `public/images/user/` — hình, icon tải từ Figma
- `docs/USER_DEVELOPMENT_STATUS.md` — tài liệu này

Không sửa `src/lib`, `src/types`, `src/components/shared` hay bất kỳ file ADMIN nào. Không thêm thư viện. Đã so với `origin/feat/admin`: hai nhánh không sửa chung file nào.

Ngoại lệ, đã được chủ nhánh đồng ý ngày 12/12/2026 (xem mục 4):

- `src/db/seed.ts`: ảnh, tên, giá, quy cách sản phẩm và combo theo Figma; thêm 2 món, 2 combo; phụ đề nhóm đặc sản trên Trang chủ.
- `src/db/schema.ts`: tên bảng và cột trong database đổi sang tiếng Việt không dấu. Tên dùng trong code giữ nguyên.
- `src/db/doi-ten-tieng-viet.ts` (mới) và lệnh `npm run db:doi-ten` trong `package.json`: đổi tên cho database cũ mà giữ dữ liệu.
- `public/images/user/products/`: 16 ảnh sản phẩm và combo (WebP).

Quy ước file trong `src/actions/user/`:

- File có `'use server'` (`auth.ts`, `cart.ts`, `checkout.ts`, `orders.ts`, `reviews.ts`, `chat.ts`): Server Action, trình duyệt gọi được.
- File không có `'use server'` (`*-queries.ts`, `order-access.ts`, `session.ts`, `site-content.ts`, `catalog.ts`...): chỉ chạy trên server, trình duyệt không gọi trực tiếp được.
- File quy tắc dùng chung cho cả hai phía nằm ở `src/components/user/*-rules.ts` và không đụng database.

---

## 2. Các trang

| Đường dẫn | Figma | Ai xem được | Trạng thái |
|---|---|---|---|
| `/` | Trang chủ | Mọi người | Xong |
| `/products`, `/combos` | Sản phẩm, Combo | Mọi người | Xong |
| `/products/[slug]` | Chi tiết sản phẩm | Mọi người | Xong |
| Giỏ hàng (ngăn kéo bên phải) | Cart drawer | Mọi người | Xong |
| `/checkout` + popup đặt hàng thành công | 522:4423, 575:3942 | Khách và thành viên | Xong |
| `/login`, `/register` | Đăng nhập, Đăng ký | Chưa đăng nhập | Xong |
| Menu tài khoản trên header | Account dropdown | Thành viên | Xong |
| `/account/profile` | Thông tin tài khoản | Thành viên | Xong |
| `/account/orders` | 648:8308 | Thành viên: danh sách. Khách: form tra cứu | Xong |
| `/account/orders/[code]` | 649:8782 | Chủ đơn (thành viên hoặc khách đã tra cứu) | Xong |
| Popup hủy đơn | Không có frame Figma | Chủ đơn, đơn "Chờ xác nhận" | Xong (tự thiết kế theo tông chung) |
| `/account/reviews?order=MÃ` + popup thành công | 657:7377, 657:8828 | Chủ đơn đã đăng nhập, đơn "Đã giao" | Xong |
| `/chat`, `/chat?order=MÃ` | 657:8535 | Mọi người | Xong |
| `/contact` | 522:3533 | Mọi người | Xong |
| Trạng thái trống (giỏ trống, chưa có đơn, không có kết quả, chưa có tin nhắn...) | Theo từng trang | — | Xong |

Không còn trang nào dùng `UserModulePlaceholder`. File `module-placeholder.tsx` vẫn được giữ lại phòng khi nhánh khác còn dùng.

---

## 3. Chức năng và quy tắc nghiệp vụ

### Giỏ hàng
- Lưu trong `localStorage` (`nc36_cart`), mỗi dòng chỉ gồm `{kind, id, quantity}`. Giá không lưu ở trình duyệt.
- Giá, tồn kho và số lượng tối đa được server tính lại mỗi khi mở giỏ (`cart.ts`, `cart-pricing.ts`). Combo bị giới hạn theo tồn kho của từng sản phẩm thành phần.
- Thanh tiến độ miễn phí giao hàng đọc ngưỡng từ `store_settings` do ADMIN cài.

### Thanh toán (COD)
- Khách vãng lai và thành viên đều đặt được.
- Server tính lại giá, phí giao, mã giảm giá; số tiền trình duyệt gửi lên bị bỏ qua.
- Một transaction làm cả ba việc: tạo `orders`, `order_items`, 1 dòng `order_status_logs` "pending", và tăng `vouchers.used_count` có điều kiện (còn lượt, còn hạn, đủ giá trị tối thiểu).
- Không trừ kho khi đặt. ADMIN trừ kho (FEFO) khi chuyển đơn sang "Đang giao".
- Chặn bấm "Đặt hàng" hai lần. Popup thành công chỉ hiện sau khi đơn đã lưu.

### Tài khoản
- Đăng ký và đăng nhập bằng số điện thoại + mật khẩu. Mật khẩu được băm bằng hàm chung `@/lib/auth`. Phiên đăng nhập là cookie JWT `nc36_session`.
- Không có đăng nhập Google, Facebook hay OTP. Nút Facebook ở trang đăng ký chỉ báo "chưa hỗ trợ".
- Trang tài khoản cho sửa thông tin và đổi mật khẩu.
- `?next=` chỉ nhận đường dẫn nội bộ (`safe-next.ts`).

### Đơn hàng của tôi
- Thành viên chỉ thấy đơn của mình. Có lọc theo trạng thái, tìm kiếm không phân biệt dấu và lọc theo thời gian.
- Khách vãng lai tra cứu bằng mã đơn và số điện thoại nhận hàng:
  - Nhập sai mã hoặc sai số điện thoại đều nhận cùng một thông báo "không tìm thấy".
  - Đơn của thành viên thì yêu cầu đăng nhập.
  - Tra đúng thì server ghi cookie httpOnly `nc36_guest_orders` (tối đa 5 đơn, 30 ngày). Mỗi lần mở trang server vẫn so lại với database.
- Trang chi tiết có thanh tiến trình theo `order_status_logs`, danh sách sản phẩm, thông tin nhận hàng và thanh toán.
- Hủy đơn chỉ khi đơn đang "pending":
  - Câu lệnh cập nhật có điều kiện `WHERE order_status = 'pending'`, nên ADMIN vừa xác nhận thì khách không hủy được nữa.
  - Ghi log `cancelled` với ghi chú "Khách hàng hủy đơn: {lý do}".
  - Không đổi kho và không trả lượt voucher, giống cách ADMIN hủy.

### Đánh giá
- Chỉ chủ đơn đã đăng nhập, và chỉ khi đơn "Đã giao".
- Đánh giá từng sản phẩm. Với combo thì đánh giá từng sản phẩm bên trong, vì bảng `reviews` gắn với `product_id`.
- Mỗi sản phẩm chỉ được đánh giá một lần trong một đơn. Server kiểm tra lại trong transaction nên bấm gửi hai lần không tạo bản trùng.
- Ghi `status = 'pending'` và `is_featured_home = false`. ADMIN phản hồi ở `/admin/reviews`; phản hồi hiện lại ở thẻ "Phản hồi từ Nem Chua 36".
- Các ô "Cảm nhận nhanh" được ghép vào đầu `comment`, ví dụ "Ngon, Giao nhanh. Nội dung...".

### Chat
- Ghi vào bảng `chat_messages`. ADMIN thấy tin ở `/admin/chat`, câu trả lời được ghi với cùng `session_id`.
- Không có trả lời tự động hay tin nhắn giả. Trang tự đọc lại mỗi 15 giây khi tab đang mở.
- Phiên chat:
  - Thành viên: đọc mọi tin có `user_id` của mình và gửi tiếp vào phiên gần nhất. Chưa có phiên thì tạo `kh-<mã khách hàng>`.
  - Khách vãng lai: phiên `g-<uuid ngẫu nhiên>` trong cookie httpOnly `nc36_chat_session` (180 ngày). Chỉ đọc tin có đúng `session_id` đó và `user_id` rỗng, nên có sửa cookie cũng không đọc được tin của thành viên.
- `?order=MÃ` chỉ được gắn vào `related_order_code` khi người gửi có quyền xem đơn đó.
- Chặn tin rỗng và tin quá 600 ký tự (giống giới hạn của ADMIN). Cùng nội dung gửi lại trong 10 giây chỉ lưu một lần. Tối đa 10 tin mỗi phút.
- Trạng thái "Đang hoạt động / Ngoài giờ làm việc" tính theo giờ làm việc ADMIN nhập trong CMS.

### Liên hệ
- Số điện thoại, địa chỉ và giờ hỗ trợ đọc từ khối CMS `footer` (giống footer cuối trang).
- Ba kênh liên hệ: Facebook (mở tab mới), Chat (`/chat`), Gọi điện (`tel:`).

---

## 4. Nối với database và ADMIN

Cột đầu là tên bảng thật trong database (tiếng Việt), trong ngoặc là tên dùng trong code.

| Bảng | USER đọc | USER ghi | Ghi chú |
|---|---|---|---|
| `san_pham` (`products`), `combo` (`combos`), `chi_tiet_combo` (`comboItems`), `danh_muc` (`categories`) | Có (chỉ `trang_thai = 'active'`) | Không | Điểm sao trung bình tính từ bảng `danh_gia`, không dùng cột `diem_danh_gia_tb` |
| `don_hang` (`orders`), `chi_tiet_don_hang` (`orderItems`), `lich_su_trang_thai_don` (`orderStatusLogs`) | Có | Tạo đơn; hủy đơn "pending" | Mã đơn tạo theo dạng `NC` + 6 số |
| `ma_giam_gia` (`vouchers`) | Có | Tăng `da_dung` khi đặt hàng | Trong cùng transaction tạo đơn |
| `nguoi_dung` (`users`) | Có | Đăng ký, sửa hồ sơ, đổi mật khẩu | Vai trò `customer` |
| `danh_gia` (`reviews`) | Có | Thêm đánh giá `pending` | ADMIN phản hồi → `replied` |
| `tin_nhan_chat` (`chatMessages`) | Có | Thêm tin `customer` | ADMIN thêm tin `shop` |
| `cau_hinh_website` (`siteConfigs`) | `cms_home_blocks`, `store_settings` | Không | Có giá trị mặc định nếu ADMIN chưa lưu |
| `lo_hang` (`inventoryBatches`), `giao_dich_kho` (`inventoryTransactions`), `khuyen_mai` (`promotions`) | Không | Không | Do ADMIN quản lý |

Không chạy migration nào khác, không reseed. Dữ liệu thử nghiệm tạo trong lúc kiểm tra (đơn, đánh giá, tin nhắn) đã được xóa từng dòng một; tồn kho và lượt dùng voucher không đổi.

### Tên bảng và cột tiếng Việt (12/12/2026)

- Chỉ đổi **tên trong database**. Tên dùng trong code (ví dụ `products.imageUrl`) giữ nguyên, nên code USER và ADMIN không phải sửa. Cả hai nhánh không có câu SQL nào viết thẳng tên bảng.
- Bảng tra cứu đầy đủ là `src/db/schema.ts`: tên bên trái là tên trong code, chuỗi trong ngoặc là tên trong database. Ví dụ `fullName: text('ho_ten')`.
- Giữ nguyên `id` và `email` (dùng phổ biến), và **giữ nguyên các giá trị** như `'pending'`, `'delivered'`, `'customer'`. Đổi các giá trị này là đổi quy tắc nghiệp vụ ở cả hai bên.
- Database cũ (tên tiếng Anh): chạy `npm run db:doi-ten` một lần. Script đổi tên trong một transaction, giữ dữ liệu, đặt lại tên 11 chỉ mục UNIQUE, chạy lại thì tự bỏ qua. Tạo database mới bằng `npm run db:setup` thì đã có tên tiếng Việt.
- Database trên máy nhánh `TuanDayNe` đã đổi. Bản sao lưu trước khi đổi: `data/nemchua36.sao-luu-truoc-doi-ten.db` (không đưa lên git).

### Dữ liệu sản phẩm theo Figma (12/12/2026)

- **Ảnh:** 11 sản phẩm và 5 combo lấy ảnh gốc từ trang "Sản phẩm" trong Figma (frame 263:36362), lưu ở `public/images/user/products/<duong_dan>.webp`. Ảnh Nem cối và Bánh đa được cắt sẵn theo khung cắt trong Figma.
- **Tên, giá, quy cách:** sửa theo Figma trong seed và trong database trên máy, ví dụ "Nem chua truyền thống" thay cho "Nem chua dài truyền thống", Nem nướng 40.000đ (giá gốc 70.000đ), quy cách "300g/hũ". Giữ nguyên `duong_dan` (slug) để không đổi đường link.
- **Món mới:** Bánh răng bừa (`NC010`), Bánh đa Minh Châu (`NC011`). Combo mới: Song Hành (`CB004`, 2 nem dài), Đổi vị (`CB005`, 1 nem dài + 1 nem vuông). Thành phần Thử vị và Đủ vị xứ Thanh sửa theo Figma (hai combo này chưa có đơn nào).
- **Nem nướng** bỏ đánh dấu "đặc sản": Figma xếp món này vào nhóm "Nem & Món từ nem" và không đưa vào nhóm đặc sản ở Trang chủ.
- **Khi Figma tự mâu thuẫn**, lấy theo bên xuất hiện nhiều hơn, ưu tiên trang riêng của món:
  - Giá gốc Nem chua truyền thống: 35.000đ (Trang chủ và trang Chi tiết), không lấy 50.000đ (chỉ ở trang Sản phẩm).
  - Combo: theo trang Combo (trùng trang Sản phẩm), ví dụ Combo Gia đình 180.000đ, giá gốc 250.000đ; Trang chủ Figma ghi "Đại Gia Đình", giá gốc 200.000đ.
- **Đơn hàng cũ không đổi:** đơn lưu sẵn tên và giá lúc đặt.
- **Nội dung tạm:** mô tả, thành phần, cách bảo quản, tồn kho (80 và 100) của 2 món mới do mình viết tạm vì Figma không có. Nhóm nên thay bằng thông tin thật qua trang ADMIN.

Code USER đi kèm: trang Sản phẩm/Combo xếp combo nổi bật (giá cao nhất) rồi các combo còn lại theo giá tăng dần; dòng thành phần ghi kiểu Figma "1 nem dài + 1 nem cối"; thẻ combo nổi bật ghi giá "180.000" không kèm "đ"; Trang chủ hiện 2 combo giá cao nhất.

---

## 5. Chỗ khác Figma (và lý do)

| # | Màn hình | Khác gì | Lý do |
|---|---|---|---|
| 1 | Toàn site ở 1440px trên Windows | Các khối rộng hẹp lại khoảng 15px | Thanh cuộn Windows chiếm 15px; khối tự co thay vì tràn ngang |
| 2 | Header dưới 640px | "Đăng ký / Đăng nhập" thành 1 biểu tượng Đăng nhập | Figma chỉ có bản desktop; ở 375px không đủ chỗ |
| 3 | Chi tiết đơn | Không có "Dự kiến nhận hàng"; hiện mốc thời gian thật từ lịch sử trạng thái | Database không có cột ngày dự kiến |
| 4 | Mã đơn | `NC000138` thay cho `NC36-2503178` trong Figma | Dạng mã đã dùng trong dữ liệu chung |
| 5 | Popup hủy đơn | Tự thiết kế theo tông các popup khác | Figma không có frame |
| 6 | Banner các trang tài khoản | Dùng chung một ảnh nền tranh (`account-hero.webp`) | Các frame Figma dùng cùng bộ tranh |
| 7 | Đánh giá | Không có "Ảnh thực tế" và nút "Ẩn danh"; combo được đánh giá theo từng sản phẩm | Bảng `reviews` không có cột ảnh, cột ẩn danh hay `combo_id` |
| 8 | Chat | Không có nút gửi ảnh, đính kèm, biểu tượng cảm xúc | `chat_messages` chỉ lưu chữ |
| 9 | Chat | Dải ngày hiện ngày thật ("Hôm nay", "Hôm qua", "05/12/2026") | Dữ liệu thật |
| 10 | Liên hệ | Số điện thoại và địa chỉ lấy từ CMS (`0987 654 321`, Hà Đông) thay vì Figma (`0972 345 678`, TP. Thanh Hóa) | Để trang Liên hệ, footer và Chat cùng một thông tin, do ADMIN chỉnh |
| 11 | Liên hệ | Link Facebook `facebook.com/nemchua36` lấy theo Figma | CMS chưa có ô nhập link Facebook; cần chủ shop xác nhận |
| 12 | Sản phẩm | Ảnh, tên, giá, quy cách, danh sách món và combo đã theo Figma. Còn khác: thứ tự thẻ sản phẩm (xếp theo lượt bán thật, ví dụ nhóm đặc sản ra Bánh gai trước Chả tôm) | Thứ tự đổi theo doanh số; Figma chỉ là một thời điểm, và chính Figma cũng xếp khác nhau giữa Trang chủ và trang Sản phẩm |
| 13 | Trang chủ, khối Combo | Tên "Đủ vị xứ Thanh", "Combo Gia đình", giá gốc 150.000đ/250.000đ, nhãn giảm giá tính theo giá thật (-34%, -28%) | Figma Trang chủ mâu thuẫn với trang Combo (ghi "Đại Gia Đình", 200.000đ, nhãn -10% không khớp giá); lấy theo trang Combo |

---

## 6. Đã kiểm tra

**Kiểm tra tĩnh**
- `npx tsc --noEmit`: không lỗi.
- `npm run build`: thành công, 23 trang.
- Dự án không có file cấu hình ESLint riêng nên không chạy lint riêng.

**Trên trình duyệt (dev server, tài khoản mẫu KH001)**
- 1440×1024: đo vị trí các khối bằng `getBoundingClientRect` và so với số đo Figma ở trang Đơn hàng, Chi tiết đơn, Đánh giá, popup Đánh giá, Chat và Liên hệ.
- 1024×900: không tràn ngang ở Đơn hàng, Chi tiết, Đánh giá, Chat, Liên hệ. Ảnh trang Liên hệ đã được chỉnh để không đè tiêu đề.
- 375px, chưa đăng nhập: không tràn ngang ở `/`, `/products`, `/combos`, `/login`, `/register`, `/checkout`, `/account/orders`, `/chat`, `/contact`.
- Đơn hàng:
  - Đặt đơn thành viên → đơn hiện ở tab "Chờ xác nhận" → hủy (bắt buộc chọn lý do) → database có log hủy, kho không đổi.
  - Đặt đơn khách vãng lai → xem chi tiết qua cookie.
  - Tra cứu sai số điện thoại → thông báo chung.
  - Khách mở link đơn của thành viên → chỉ thấy form tra cứu, không lộ tên hay số điện thoại.
- Đánh giá:
  - Chọn "Cảm nhận nhanh" mà chưa chọn sao → báo lỗi.
  - Gửi 5 sao → popup thành công → thẻ chuyển sang "đã đánh giá" → database có dòng `pending`.
  - Đơn chưa giao → "Chưa thể đánh giá". Đơn của người khác → "Không tìm thấy".
  - Không có `?order=` → chuyển về đơn đã giao. Chưa đăng nhập → chuyển sang đăng nhập.
- Chat:
  - Gửi tin rỗng → báo lỗi. Bấm gửi hai lần → chỉ lưu 1 tin.
  - Tin có gắn `related_order_code`.
  - Chèn thử một câu trả lời "shop" vào database → trang tự hiện sau ≤ 15 giây.
  - Khách vãng lai: không thấy tin của thành viên, không gắn được mã đơn của thành viên, có phiên `g-…` riêng, tin còn sau khi tải lại trang.

**Đổi tên bảng sang tiếng Việt (12/12/2026)**
- Bản sao database: chạy `db:doi-ten` → số dòng của 15 bảng giữ nguyên; `PRAGMA foreign_key_check` không lỗi; `integrity_check` ok; chạy lần hai thì bỏ qua; `drizzle-kit push` báo "No changes detected".
- Database mới tạo từ đầu (`drizzle-kit push` + seed): chạy được, tên chỉ mục giống hệt database được đổi tên.
- Database thật: sao lưu, đổi tên, kiểm tra lại như trên. `npx tsc --noEmit` không lỗi.
- Trình duyệt: các trang USER trả 200; đăng nhập, Đơn hàng, Chi tiết đơn, Đánh giá đọc đúng dữ liệu; gửi một tin chat → lưu vào `tin_nhan_chat` → đã xóa tin thử.
- Trang Sản phẩm: 12 ảnh mới tải đủ, không còn ảnh Unsplash.
- Chưa chạy lại `npm run build` sau lần đổi này (dev server đang chạy dùng chung thư mục `.next`).

**Dữ liệu sản phẩm theo Figma (12/12/2026)**
- Database thử tạo từ seed mới: 11 sản phẩm, 5 combo, tên/giá/thành phần giống hệt database trên máy.
- Trang Sản phẩm, Combo, Trang chủ: đọc nội dung từng khối và so với Figma (tên, giá, giá gốc, quy cách, dòng thành phần, thứ tự combo). Ảnh mới tải đủ.
- Trang chi tiết Bánh răng bừa, Bánh đa Minh Châu: mở được, đúng ảnh và giá.
- Thêm combo Song Hành vào giỏ: đúng giá 56.000đ, phí ship 30.000đ; đã trả giỏ về trống.
- `npx tsc --noEmit`: không lỗi. Chưa chạy `npm run build`.

**Chưa kiểm tra / giới hạn**
- Chưa chạy chung với nhánh `feat/admin` (theo yêu cầu, không gộp nhánh để thử). Chiều ADMIN → USER chỉ được thử bằng cách chèn dữ liệu đúng định dạng ADMIN ghi, rồi xóa.
- Chưa thử trên Safari hay điện thoại thật.
- Khi đã đăng nhập, chỉ thử nút tài khoản ở 375px bằng cách đọc mã (nút chỉ còn biểu tượng), chưa đo trên trình duyệt.
- Số đo Figma được so ở các mốc chính, không so từng điểm ảnh.

---

## 7. Cần bàn với bạn làm ADMIN

1. **Database tiếng Việt (cần làm ngay khi gộp nhánh):** tên bảng và cột đã đổi sang tiếng Việt. Sau khi gộp `TuanDayNe`, chạy `npm run db:doi-ten` một lần (giữ dữ liệu) hoặc `npm run db:reset` (tạo lại dữ liệu mẫu). Nếu không, trang sẽ báo lỗi `no such table`. Code ADMIN không phải sửa.
   - **Sản phẩm:** seed đã đổi ảnh, tên, giá theo Figma và thêm 2 món, 2 combo (mục 4). Database đã có sẵn thì tên/giá cũ vẫn còn cho tới khi `db:reset`, hoặc sửa tay qua trang ADMIN. Mô tả 2 món mới là nội dung tạm, cần thay bằng thông tin thật.
2. **Đơn hàng / trạng thái:** khi hủy đơn (khách hoặc ADMIN) có trả lại lượt dùng voucher không? Hiện cả hai bên đều không trả.
3. **Đơn hàng:** có cần cột "ngày dự kiến nhận hàng" như Figma không? Nếu có, cần sửa schema và phải thống nhất trước.
4. **Đánh giá:** đánh giá mới hiện ngay ở trang chi tiết sản phẩm và tính vào điểm trung bình (trạng thái `pending` nghĩa là "chưa phản hồi", không phải "chờ duyệt"). Trang chủ chỉ hiện đánh giá ADMIN đánh dấu nổi bật; khi chưa có đánh giá nổi bật nào thì lấy đánh giá từ 4 sao. Có cần bước duyệt trước khi hiện không?
5. **Đánh giá:** muốn có ảnh đánh giá hoặc đánh giá ẩn danh như Figma thì cần thêm cột vào bảng `reviews`.
6. **Chat:** khách vãng lai hiện ở ADMIN dưới tên "Khách (g-…)". Có muốn USER hỏi tên khách trước khi chat không? Thành viên mới có phiên `kh-<mã KH>`.
7. **CMS / Liên hệ:** nên thêm ô "Link Facebook" và thống nhất số điện thoại, địa chỉ thật. Figma và CMS đang khác nhau (xem mục 5, dòng 10).
8. **Kho:** USER không trừ kho. Nhờ xác nhận ADMIN vẫn trừ khi chuyển "Đang giao".
9. **Khách hàng:** khách đăng ký tạo tài khoản vai trò `customer`, hạng `new`. Đăng nhập ở trang USER chỉ nhận tài khoản `customer`. Bảng `users` không có cột khóa tài khoản; nếu ADMIN cần khóa khách thì phải thêm cột và USER sẽ chặn đăng nhập theo cột đó.

---

## 8. Chạy thử

```powershell
npm run dev
```

Database cũ còn tên bảng tiếng Anh thì chạy trước một lần:

```powershell
npm run db:doi-ten
```

Xem dữ liệu: `npx drizzle-kit studio` (mở https://local.drizzle.studio) hoặc mở `data\nemchua36.db` bằng DB Browser for SQLite.

Mở http://localhost:3000. Tài khoản mẫu: số điện thoại `0972345218`, mật khẩu `123456`. Đơn mẫu:

- `NC000125`: đã giao, dùng để thử đánh giá
- `NC000138`: đang giao
