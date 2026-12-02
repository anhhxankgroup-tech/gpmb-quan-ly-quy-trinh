# Kế hoạch kiểm thử

| Mức | Đối tượng | Công cụ | Tiêu chí đạt |
|---|---|---|---|
| Đơn vị | Bộ tính, theo dõi tiến độ, kiểm tra phương án, báo cáo tuần (`lib/engine`) | Vitest | Mọi ca đạt; hộ mẫu ra đúng 104.228.000 đ; thử các biên 30%, 70%, đúng hạn chót |
| Cơ sở dữ liệu | Tệp SQL: ràng buộc, nhật ký, phân quyền theo dòng | Vitest + PGlite | Dữ liệu sai bị từ chối; mỗi vai trò chỉ thấy đúng dữ liệu của mình |
| Tích hợp | Luồng A, B, C và quản trị qua đăng nhập thật | Vitest + Supabase thật (`tests/tich-hop.test.ts`) | Chạy đủ luồng; RLS thật chặn đúng |
| Hệ thống | Dùng màn hình theo kịch bản từng vai trò | Trình duyệt, dữ liệu mẫu giả lập | Chạy được kịch bản; ảnh chụp trong `docs/03-thiet-ke/man-hinh/` |

Báo cáo kết quả: `bao-cao-kiem-thu.md` (sinh tự động bằng `node scripts/bao-cao-kiem-thu.mjs`).
