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

Không sửa `src/db`, `src/lib`, `src/types`, `src/components/shared`, schema, migration, seed, `package.json`, hay bất kỳ file ADMIN nào. Không thêm thư viện. Đã so với `origin/feat/admin`: hai nhánh không sửa chung file nào.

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

| Bảng | USER đọc | USER ghi | Ghi chú |
|---|---|---|---|
| `products`, `combos`, `combo_items`, `categories` | Có (chỉ `status = 'active'`) | Không | Điểm sao trung bình tính từ bảng `reviews`, không dùng cột `rating_avg` |
| `orders`, `order_items`, `order_status_logs` | Có | Tạo đơn; hủy đơn "pending" | Mã đơn tạo theo dạng `NC` + 6 số |
| `vouchers` | Có | Tăng `used_count` khi đặt hàng | Trong cùng transaction tạo đơn |
| `users` | Có | Đăng ký, sửa hồ sơ, đổi mật khẩu | Vai trò `customer` |
| `reviews` | Có | Thêm đánh giá `pending` | ADMIN phản hồi → `replied` |
| `chat_messages` | Có | Thêm tin `customer` | ADMIN thêm tin `shop` |
| `site_configs` | `cms_home_blocks`, `store_settings` | Không | Có giá trị mặc định nếu ADMIN chưa lưu |
| `inventory_batches` | Không | Không | Kho do ADMIN quản lý |

Không đổi schema, không chạy migration, không reseed. Dữ liệu thử nghiệm tạo trong lúc kiểm tra (đơn, đánh giá, tin nhắn) đã được xóa từng dòng một. Database trở về: 5 đơn, 8 dòng hàng, 5 lịch sử, 3 đánh giá, 2 tin nhắn; tồn kho và lượt dùng voucher không đổi.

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
| 12 | Ảnh sản phẩm | Ảnh trong dữ liệu mẫu (seed) không khớp tên món | Seed là phần dùng chung, USER không tự đổi |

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

**Chưa kiểm tra / giới hạn**
- Chưa chạy chung với nhánh `feat/admin` (theo yêu cầu, không gộp nhánh để thử). Chiều ADMIN → USER chỉ được thử bằng cách chèn dữ liệu đúng định dạng ADMIN ghi, rồi xóa.
- Chưa thử trên Safari hay điện thoại thật.
- Khi đã đăng nhập, chỉ thử nút tài khoản ở 375px bằng cách đọc mã (nút chỉ còn biểu tượng), chưa đo trên trình duyệt.
- Số đo Figma được so ở các mốc chính, không so từng điểm ảnh.

---

## 7. Cần bàn với bạn làm ADMIN

1. **Sản phẩm:** ảnh trong seed (Unsplash) không khớp tên món. Có thay bằng ảnh thật không? Seed là phần dùng chung.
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

Mở http://localhost:3000. Tài khoản mẫu: số điện thoại `0972345218`, mật khẩu `123456`. Đơn mẫu:

- `NC000125`: đã giao, dùng để thử đánh giá
- `NC000138`: đang giao
