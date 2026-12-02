# Quản lý quy trình giải phóng mặt bằng

Bài tập lớn môn **Nhập môn Công nghệ phần mềm** (Viện Đại học Mở Hà Nội, Khoa CNTT).
Phần mềm giúp Ban Quản lý dự án đầu tư - hạ tầng xã Phúc Lộc theo dõi 15 bước bồi thường, hỗ trợ, tái định cư theo Quyết định 105/2026/QĐ-UBND và tính bồi thường, hỗ trợ theo Quyết định 40/2026/QĐ-UBND.

Công nghệ: Next.js 15 (App Router) + Supabase (Postgres, Auth, phân quyền theo dòng RLS) + TypeScript + Vitest.

## Ba luồng nghiệp vụ chính
| Luồng | Việc làm | Yêu cầu |
|---|---|---|
| A. Hồ sơ hộ | Dự án, hộ bị thu hồi, khẩu giao / phát sinh / trùng, thửa đất | FR01 - FR03 |
| B. Kiểm đếm và tính bồi thường | Kiểm đếm cây, hoa màu, vật kiến trúc; tính đất, chuyển đổi nghề, ổn định đời sống (gạo), hoa màu, thưởng bàn giao; kiểm tra phương án; biểu tổng hợp theo đợt | FR04 - FR10, FR21 |
| C. Theo dõi tiến độ | Trạng thái 15 bước theo dự án và theo hộ, cảnh báo trễ hạn, thiếu giấy tờ, duyệt của lãnh đạo, chi trả, báo cáo tuần xuất Word | FR11 - FR19 |

Nhóm E (quản trị hệ thống, không tính vào ba luồng): đăng nhập, ba vai trò (quản trị hệ thống, lãnh đạo Ban, cán bộ GPMB), quản lý tài khoản, gán cán bộ phụ trách, tham số tính, nhật ký hoạt động (FR22 - FR26).

## Cài đặt và chạy
```bash
npm install
cp .env.example .env.local        # điền URL, anon key, service role key của dự án Supabase
```
1. Trong Supabase: **SQL Editor** > dán toàn bộ `supabase/migrations/0001_khoi_tao.sql` > Run.
2. Tạo dữ liệu mẫu giả lập và 3 tài khoản mẫu (mật khẩu in ra một lần):
   ```bash
   node --env-file=.env.local scripts/nap-du-lieu-mau.mjs
   ```
3. Chạy: `npm run dev` rồi mở http://localhost:3000 (bản chạy thật: `npm run build && npm start`).

Dữ liệu mẫu hoàn toàn giả lập, không có thông tin của người dân thật. Khoá `SUPABASE_SERVICE_ROLE_KEY` chỉ dùng phía máy chủ, tuyệt đối không đưa lên Git (`.env*` đã được bỏ qua trong `.gitignore`).

## Kiểm thử
```bash
npm test                               # kiểm thử bộ tính (34 ca) và cơ sở dữ liệu trên Postgres giả lập (22 ca)
node --env-file=.env.local ./node_modules/vitest/vitest.mjs run tests/tich-hop.test.ts   # tích hợp trên Supabase thật (11 ca)
node scripts/bao-cao-kiem-thu.mjs      # lập docs/04-kiem-thu/bao-cao-kiem-thu.md từ kết quả chạy thật
```

## Cấu trúc thư mục
| Thư mục | Nội dung |
|---|---|
| `app/` | Màn hình và thao tác (Server Components, Server Actions) |
| `lib/engine/` | Bộ tính bồi thường, theo dõi 15 bước, kiểm tra phương án, báo cáo tuần (thuần mã, có kiểm thử) |
| `lib/` | Kết nối Supabase, xác thực, nạp dữ liệu, xuất Word |
| `supabase/migrations/` | Cơ sở dữ liệu, ràng buộc, RLS, nhật ký |
| `tests/` | Kiểm thử tự động |
| `scripts/` | Nạp dữ liệu mẫu, lập báo cáo kiểm thử |
| `docs/` | Tài liệu dự án: quản lý, thu thập yêu cầu, đặc tả, thiết kế, kiểm thử, báo cáo |

## Quy tắc đặt tên
Tệp mã nguồn: chữ thường nối bằng gạch ngang. Biến, hàm: camelCase. Bảng và cột cơ sở dữ liệu: snake_case không dấu. Nhánh Git: `loai/ten-ngan`. Lần lưu Git: kiểu `feat:`, `fix:`, `docs:`, `test:`, `chore:` kèm nội dung bằng tiếng Việt.
