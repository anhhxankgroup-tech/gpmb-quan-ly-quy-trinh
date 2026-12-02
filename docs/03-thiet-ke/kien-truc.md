# Thiết kế kiến trúc, cơ sở dữ liệu

Chi tiết ở Chương 4 của báo cáo. Tóm tắt:

- Kiến trúc ba lớp: trình bày (`app/`), nghiệp vụ (`lib/engine/`, thuần mã), truy cập dữ liệu (`lib/`); dữ liệu ở Supabase (Postgres, Auth).
- Phân quyền theo dòng (RLS) trong cơ sở dữ liệu: cán bộ chỉ thấy dự án mình phụ trách, lãnh đạo thấy tất cả, quản trị không thấy dữ liệu hộ.
- Câu lệnh dựng cơ sở dữ liệu: `supabase/migrations/0001_khoi_tao.sql`.

![Kiến trúc](kien-truc-gpmb.png)

![Mô hình dữ liệu 1](erd-gpmb-1.png)

![Mô hình dữ liệu 2](erd-gpmb-2.png)

![Trình tự tính và lưu phương án](tuan-tu-tinh.png)

![Use case](usecase-gpmb.png)

![Phân rã chức năng 1](chucnang-gpmb-1.png)

![Phân rã chức năng 2](chucnang-gpmb-2.png)
