# 🌿 Nem Chua 36 — Website Bán Đặc Sản Thanh Hóa & Quản Trị Cửa Hàng

> Dự án môn Phát triển ứng dụng — Thiết kế chuẩn hóa cho **2 thành viên làm việc song song (Admin & User)** và tối ưu cho AI hỗ trợ lập trình trên máy cá nhân.

- **Thiết kế Figma:** [Mở file Figma Nem Chua 36](https://www.figma.com/design/8q9jQcZr26RhTxDGpKMb1D/ptud?node-id=194-386)
- **Đặc tả nghiệp vụ & kỹ thuật chi tiết:** [`docs/PROJECT_SPEC.md`](./docs/PROJECT_SPEC.md)
- **Bảng chia việc Admin vs User & Link từng màn Figma:** [`docs/TEAM_SPLIT_AND_FIGMA_MAP.md`](./docs/TEAM_SPLIT_AND_FIGMA_MAP.md)

---

## 🚀 Chạy Dự Án Trong 3 Lệnh (Trên Máy Cá Nhân)

Yêu cầu duy nhất: Máy đã cài **Node.js (v20+)** và **Git**. **Không cần** cài Docker, MySQL hay PostgreSQL.

```bash
# 1. Cài đặt thư viện
npm install

# 2. Tạo CSDL SQLite cục bộ (data/nemchua36.db) & nạp sẵn dữ liệu mẫu
npm run db:setup

# 3. Khởi chạy server phát triển
npm run dev
```

Mở trình duyệt tại:
- **Giao diện Khách hàng (Storefront):** `http://localhost:3000`
- **Giao diện Quản trị (Admin Portal):** `http://localhost:3000/admin`

### Tài khoản mẫu có sẵn sau khi chạy `npm run db:setup`
| Vai trò | Email | Mật khẩu |
| :--- | :--- | :--- |
| **Admin (Chủ cửa hàng)** | `admin@nemchua36.vn` | `123456` |
| **Khách hàng mẫu** | `minhanh@gmail.com` | `123456` |

*(Khi muốn xóa sạch DB thử nghiệm để khôi phục dữ liệu mẫu ban đầu, chạy `npm run db:reset`).*

---

## 🤝 Phân Chia Công Việc Cho 2 Thành Viên (Không Đụng Code Nhau)

Cấu trúc mã nguồn được tách thành **2 khu vực độc lập hoàn toàn** cùng dùng chung tầng CSDL (`src/db/`):

```text
src/
├── app/
│   ├── (user)/              # 👤 BẠN CÙNG NHÓM LÀM Ở ĐÂY (Trang chủ, SP, Giỏ hàng, Checkout, Đơn của tôi, Chat...)
│   └── admin/               # 🛠️ CHỦ REPO LÀM Ở ĐÂY (Dashboard, Đơn hàng, SP, Kho lô HSD, KM, CRM, CMS...)
├── components/
│   ├── user/                # 👤 Component riêng của phần Khách hàng
│   ├── admin/               # 🛠️ Component riêng của phần Quản trị
│   └── shared/              # 🧩 Component nhỏ dùng chung (nếu cần)
├── actions/
│   ├── user/                # 👤 Server Actions xử lý nghiệp vụ phía Khách hàng
│   └── admin/               # 🛠️ Server Actions xử lý nghiệp vụ phía Quản trị
├── db/                      # 🗄️ DÙNG CHUNG: Drizzle Schema (15 bảng) + Seed dữ liệu mẫu
└── lib/                     # ⚙️ DÙNG CHUNG: Auth JWT Cookie, Format VNĐ/Ngày, Hằng số trạng thái
```

### Quy ước làm việc với Git để không bao giờ bị Conflict:
1. **Người làm Admin:** Tạo nhánh `git checkout -b feat/admin`, chỉ tạo/sửa file trong `src/app/admin/**`, `src/components/admin/**`, `src/actions/admin/**`.
2. **Người làm User:** Tạo nhánh `git checkout -b feat/user`, chỉ tạo/sửa file trong `src/app/(user)/**`, `src/components/user/**`, `src/actions/user/**`.
3. File CSDL `data/nemchua36.db` đã được đưa vào `.gitignore` nên dữ liệu test trên máy ai nằm yên ở máy người đó.
4. Trước khi push lên GitHub, chạy `npm run typecheck` để đảm bảo không có lỗi TypeScript.

---

## 🤖 Mẹo Giao Việc Cho AI Code Cực Nhanh

Mỗi file trang trong `src/app/(user)/...` và `src/app/admin/...` đều đã được gắn sẵn **Node ID Figma chuẩn** ở đầu file.
- Khi làm phần **Admin**, bạn chỉ cần nhắn AI:
  > *"Đọc `docs/PROJECT_SPEC.md` và `docs/TEAM_SPLIT_AND_FIGMA_MAP.md`, sau đó hoàn thiện đầy đủ phần Admin trong `src/app/admin`, `src/components/admin` và `src/actions/admin` bám sát thiết kế Figma."*
- Bạn của bạn làm phần **User** chỉ cần nhắn AI:
  > *"Đọc `docs/PROJECT_SPEC.md` và `docs/TEAM_SPLIT_AND_FIGMA_MAP.md`, sau đó hoàn thiện đầy đủ phần Storefront trong `src/app/(user)`, `src/components/user` và `src/actions/user` bám sát thiết kế Figma."*
