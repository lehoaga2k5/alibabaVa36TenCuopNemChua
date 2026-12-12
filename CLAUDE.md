# Ghi chú cho Claude (và người làm cùng) — Nem Chua 36

Claude Code tự đọc file này mỗi khi mở dự án. Người làm cùng cũng nên đọc qua.

## Việc đầu tiên: kiểm tra database có cần cập nhật không

Nhánh `TuanDayNe` (phần khách hàng) đã thay đổi database:

- Tên bảng và cột đổi sang tiếng Việt không dấu (ví dụ `products` → `san_pham`). Tên dùng trong code giữ nguyên.
- Thêm cột `nguoi_dung.anh_dai_dien`, `danh_gia.anh_danh_gia` và 2 bảng mới `luot_huu_ich_danh_gia`, `phan_hoi_danh_gia`.

Ai gộp nhánh này mà vẫn dùng file `data/nemchua36.db` cũ thì web sẽ báo lỗi kiểu `no such table` hoặc `no such column` cho tới khi cập nhật database.

**Claude:** khi bắt đầu làm việc trong dự án này, trước khi chạy web hoặc đụng vào database, hãy chạy lệnh kiểm tra dưới đây. Lệnh chỉ đọc, không sửa gì.

```
node --input-type=module -e "import {createClient} from '@libsql/client'; import {existsSync} from 'node:fs'; if (!existsSync('data/nemchua36.db')) { console.log('CHUA_CO_DATABASE'); process.exit(0); } const c = createClient({url: 'file:./data/nemchua36.db'}); const q = async (s) => (await c.execute(s)).rows.map((r) => r.name); const t = await q('select name from sqlite_master'); const ok = t.includes('luot_huu_ich_danh_gia') && t.includes('phan_hoi_danh_gia') && (await q('pragma table_info(danh_gia)')).includes('anh_danh_gia') && (await q('pragma table_info(nguoi_dung)')).includes('anh_dai_dien'); console.log(t.includes('products') ? 'TEN_TIENG_ANH' : ok ? 'DA_CAP_NHAT' : 'CAN_CAP_NHAT');"
```

Chạy ở thư mục gốc dự án, sau `npm install`.

Nếu kết quả là `DA_CAP_NHAT` thì không cần làm gì và không cần hỏi. Nếu khác, **báo cho người dùng kết quả và hỏi họ có muốn chạy các lệnh cập nhật dưới đây không. Chỉ chạy khi họ đồng ý, không tự chạy.**

| Kết quả | Nghĩa là | Lệnh cần chạy, theo thứ tự |
|---|---|---|
| `CHUA_CO_DATABASE` | Chưa có file database | `npm run db:setup` |
| `TEN_TIENG_ANH` | Database cũ, tên bảng còn tiếng Anh | `npm run db:doi-ten`, rồi `npm run db:push`, rồi `npx tsx src/db/them-danh-gia-mau.ts` |
| `CAN_CAP_NHAT` | Đã có tên tiếng Việt nhưng thiếu phần đánh giá mới | `npm run db:push`, rồi `npx tsx src/db/them-danh-gia-mau.ts` |

Trước khi chạy các lệnh cập nhật:

1. Tắt web đang chạy (`npm run dev` hoặc `npm run start`).
2. Sao lưu database: chép `data/nemchua36.db` thành `data/nemchua36.sao-luu-<ngày>.db`. File trong `data/` không lên git.

Các lệnh trên giữ nguyên dữ liệu đang có:

- `db:doi-ten` chỉ đổi tên bảng và cột, chạy lại thì tự bỏ qua.
- `db:push` chỉ thêm cột và bảng mới. Nếu `drizzle-kit` hỏi xác nhận việc có thể làm mất dữ liệu (data loss, truncate, delete) thì dừng lại và hỏi người dùng, không tự chọn đồng ý.
- `them-danh-gia-mau.ts` thêm 7 khách mẫu có ảnh đại diện, 7 đánh giá mẫu (4 đánh giá nổi bật ở Trang chủ), lượt "Hữu ích" và 1 phản hồi. Chạy lại thì tự bỏ qua.

Chạy xong thì chạy lại lệnh kiểm tra: phải ra `DA_CAP_NHAT`.

Cách khác là `npm run db:reset`: xóa database và tạo lại từ đầu với dữ liệu mẫu. Cách này **mất hết dữ liệu đã nhập** (đơn hàng, tài khoản, sản phẩm sửa tay...). Chỉ dùng khi người dùng nói rõ là muốn làm vậy.

Chi tiết các thay đổi: `docs/USER_DEVELOPMENT_STATUS.md`, mục 1, 4 và 7.

## Quy ước khi làm chung

- Phần khách hàng (USER): `src/app/(user)/`, `src/components/user/`, `src/actions/user/`, `public/images/user/`.
- Phần quản trị (ADMIN): `src/app/admin/`, `src/components/admin/`, `src/actions/admin/`.
- Mỗi người sửa phần của mình. Phần dùng chung (`src/db/`, `src/lib/`, `package.json`, `next.config.ts`) thì bàn với nhau trước khi sửa.
- Không đưa lên git: `data/*.db`, `public/uploads/*`, `.env`.
- Không xóa, reset hay nạp lại dữ liệu mẫu cho database khi người dùng chưa đồng ý.
- Tài khoản mẫu để thử trên máy: khách `0972345218` / `123456`, quản trị `admin@nemchua36.vn` / `123456`.
