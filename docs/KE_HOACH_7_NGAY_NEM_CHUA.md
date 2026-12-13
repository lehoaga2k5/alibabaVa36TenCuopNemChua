# WebappNemchua · Kế hoạch 05–11/12/2026

Hai người phát triển song song trên hai nhánh từ cùng một phiên bản nền. Mỗi người dùng SQLite cục bộ và dữ liệu mẫu riêng. Mỗi ô trong bảng là việc có thể tự nghiệm thu trên nhánh của người phụ trách.

| Ngày | Bạn · `feat/admin` | Bạn cùng nhóm · `feat/user` |
|---|---|---|
| 05/12 | Chạy Admin với tài khoản mẫu, chuẩn bị đơn chờ và hai lô có hạn dùng khác nhau. | Chạy storefront với sản phẩm mẫu, chuẩn bị giỏ dưới và đúng ngưỡng miễn phí giao hàng. |
| 06/12 | Tạo danh mục, sản phẩm và nhập lô. Đọc lại số lượng đã lưu. | Đăng ký, đăng nhập, tìm sản phẩm, mở chi tiết và kiểm tra giỏ sau khi tải lại. |
| 07/12 | Mở đơn mẫu, xác nhận và kiểm tra lịch sử trạng thái. | Đặt COD cho khách vãng lai và thành viên. Đối chiếu tổng tiền, phí giao và mã đơn đã lưu. |
| 08/12 | Giao đơn mẫu, trừ lô còn hạn gần nhất trước, kiểm tra thiếu hàng, cảnh báo hạn và thu COD. Thử lại thao tác để kiểm tra trừ kho hai lần. | Theo dõi các đơn mẫu ở từng trạng thái. Thử hủy đơn chờ, kiểm tra chặn hủy sau xác nhận. |
| 09/12 | Tạo voucher, chương trình mua X tặng Y, combo và cấu hình sáu khối CMS. Đọc lại cấu hình đã lưu. | Dùng ưu đãi và cấu hình CMS mẫu để kiểm tra checkout, combo và hiển thị trang chủ. |
| 10/12 | Rà CRM, phản hồi đánh giá/chat mẫu, dashboard, CSV và cài đặt. | Gửi đánh giá, chat, thử liên hệ, kiểm tra trên điện thoại. |
| 11/12 | Rà quyền Admin, số lượng tồn và lịch sử đơn sau tích hợp. | Chạy lại hành trình mua hàng và đối chiếu trạng thái sau tích hợp. |

## Phạm vi và điểm ghép

Admin sở hữu `src/app/admin`, `src/actions/admin`, `src/components/admin`. User sở hữu `src/app/(user)`, `src/actions/user`, `src/components/user`. Hai bên dùng schema và quy tắc có sẵn cho giá, phí giao hàng, trạng thái đơn và tồn kho. Nếu cần đổi `src/db`, `src/lib` hoặc kiểu dùng chung, Codex ghi tác động lên cả hai nhánh và điều phối một thay đổi riêng. Trong lúc chờ, mỗi người tiếp tục hạng mục khác trên nhánh mình.

Cuối 08/12, Codex ghép thử phần đã sẵn sàng và ghi lỗi theo người phụ trách. Mốc này không chặn nghiệm thu riêng. Ngày 11/12, chạy typecheck, build và thử từ khách đặt COD đến Admin xuất lô và khách thấy trạng thái mới. Nếu lịch trễ, ưu tiên luồng bán hàng và kho, sau đó mới đến báo cáo mở rộng và tinh chỉnh giao diện. Các mốc là mục tiêu đề xuất, chưa phải kết quả kiểm thử.

## Kết quả ngày 05/12

Đã chạy storefront và Admin trên máy dự án. Gemini viết form và server action đăng nhập Admin, Codex tích hợp và kiểm tra bằng cách gửi form thật. Khách chưa đăng nhập được chuyển đến trang đăng nhập (307). Tài khoản Admin mẫu đăng nhập thành công (303), nhận cookie phiên và mở dashboard (200). Sai mật khẩu hoặc dùng tài khoản khách đều bị từ chối. Trang chủ trả 200 và hiển thị sản phẩm mẫu. TypeScript kiểm tra thành công.

Đơn chờ dùng cho Admin là NC000111, có nem chua dài. Hai lô cùng sản phẩm ở DB cục bộ là NC36-2612A (còn 420, hạn 12/12/2026) và NC36-DAY1-B (còn 12, hạn 18/12/2026). Lô thứ hai được bổ sung vào DB cục bộ kèm phiếu nhập, chưa xuất kho.

| Ca thử User | Giỏ chuẩn bị từ sản phẩm đang bán | Tạm tính | Phí ship kỳ vọng | Tổng COD kỳ vọng |
|---|---|---:|---:|---:|
| Dưới ngưỡng | 1 chả tôm Thanh Hóa | 95.000₫ | 30.000₫ | 125.000₫ |
| Đúng ngưỡng | 1 chả tôm Thanh Hóa + 1 mắm tép Ba Làng Thanh Hóa | 170.000₫ | 0₫ | 170.000₫ |

Đã đối chiếu giá và tạm tính trong SQLite. Phí ship và tổng COD là kết quả cần kiểm tra khi checkout hoàn thành ngày 07/12.

## Kết quả phần Admin ngày 2

Đã kiểm tra qua các form trên /admin/categories, /admin/products và /admin/warehouse bằng phiên đăng nhập Admin. Tạo danh mục và sản phẩm mới có tồn ban đầu bằng 0, nhập lô 17 đơn vị rồi tải lại trang kho. SQLite ghi đúng hạn dùng, tồn sản phẩm và tồn lô đều bằng 17, có đúng một giao dịch nhập. Gửi lại cùng mã lô bị từ chối và tồn vẫn bằng 17. Đã dọn các bản ghi thử và chạy npm run typecheck thành công. Luồng User ngày 2 do thành viên B phụ trách.

## Kết quả phần Admin ngày 3–4 (07/12 – 08/12)

Đã hoàn thiện `/admin/orders`, `/admin/orders/[code]` và nâng cấp `/admin/warehouse` với luồng xử lý đơn hàng và xuất kho FEFO nguyên tử (`src/actions/admin/orders.ts`, `src/actions/admin/catalog.ts`, `src/components/admin/order-actions.tsx`).

- **Kiểm thử trình duyệt thực tế (`http://localhost:3000`):** Đăng nhập Admin (`admin@nemchua36.vn`) → mở `/admin/orders` → vào chi tiết `#NC000111` → bấm **Xác nhận đơn hàng** (`pending` → `processing`) → bấm **Giao đơn & Xuất kho (FEFO)** (`processing` → `shipping`, tự động trừ lô có hạn gần nhất `NC36-2612A` HSD `12/12/2026` trước `NC36-DAY1-B` HSD `18/12/2026`, kèm trừ `NC36-2612B` HSD `13/12/2026` và hiển thị cảnh báo lô sắp hết hạn + nhật ký xuất kho trên `/admin/warehouse`) → bấm **Xác nhận Đã giao & Đã thu COD** (`delivered` + `paid`).
- **Kiểm tra tình huống biên SQLite:** Chống trừ kho 2 lần khi lặp lại thao tác (`claimed rows = 0`); kiểm tra thiếu hàng (`9.999` so với `431` còn hạn) rollback nguyên vẹn đơn ở `processing`. Đã khôi phục trạng thái mẫu sạch (`#NC000111` ở `pending`) và vượt qua `npm run typecheck` + `npm run build` (21/21 routes).

## Kết quả phần Admin ngày 5–7 (09/12 – 11/12)

Đã hoàn thiện toàn bộ các phân hệ Admin còn lại trên nhánh `feat/admin` (100% nằm gọn trong `src/app/admin`, `src/components/admin`, `src/actions/admin`):

- **Ngày 5 (Khuyến mãi & CMS):** `/admin/promotions` đủ 3 tab (*Mã giảm giá*, *Chương trình khuyến mãi Mua X tặng Y*, *Combo ưu đãi*) và `/admin/website` quản trị 6 khối Trang chủ (`cms_home_blocks` trong `site_configs`). Kiểm thử thực tế tạo/xóa voucher `TEST50K`, chương trình `Test Mua 5 Tặng 1`, combo `CBTEST` và lưu/tải lại 6 khối CMS đều giữ nguyên cấu hình trong SQLite.
- **Ngày 6 (CRM, Đánh giá, Chat, Báo cáo CSV, Dashboard, Cài đặt):**
  - `/admin/customers` & `/admin/customers/[code]`: Thống kê Khách mới/Thân thiết/VIP, tìm kiếm, xem lịch sử đơn & cập nhật phân nhóm.
  - `/admin/reviews` & `/admin/chat`: Lọc đánh giá, phản hồi khách & ghim Trang chủ; hộp thư Chat Admin đọc/trả lời phiên `demo-minhanh`.
  - `/admin/reports` & `/admin/reports/export`: Báo cáo doanh thu & hàng hóa/khách hàng + xuất CSV UTF-8 BOM (đã kiểm tra phân quyền: chưa đăng nhập trả `401`, tài khoản khách trả `401`, Admin trả `200 text/csv`).
  - `/admin` (Dashboard) & `/admin/settings`: Biểu đồ doanh thu, tỷ lệ khách quay lại, mã giảm giá, mục cần theo dõi và lưu cấu hình chung / COD / Freeship (`store_settings`).
- **Ngày 7 (Rà quyền & Nghiệm thu):** Toàn bộ layout và Server Actions Admin đều kiểm tra phiên `role === 'admin'`; bổ sung nút **Đăng xuất** (`adminLogoutAction`) trên Header. Đã kiểm thử bằng trình duyệt thật (hết 10/10 hạng mục) và chạy `npm run typecheck` + `npm run build` thành công (28/28 routes). Chờ nhánh `feat/user` của thành viên B hoàn thiện để ghép tích hợp chéo cuối kỳ.
