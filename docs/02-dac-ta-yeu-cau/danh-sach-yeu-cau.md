# Danh sách yêu cầu chức năng (Product Backlog)

Nguồn: Chương 3 của báo cáo. Cột "Minh chứng" ghi mã phỏng vấn (PV-01: lãnh đạo, PV-02: cán bộ GPMB, PV-03: kế toán) và số câu hỏi, xem `docs/01-thu-thap-yeu-cau/bien-ban-phong-van.docx`.

| Mã | Nhóm | Yêu cầu | Căn cứ | Ưu tiên | Minh chứng | Tình trạng |
|---|---|---|---|---|---|---|
| FR01 | A. Dự án và hồ sơ hộ | Tạo, sửa, đóng dự án GPMB (tên dự án, địa bàn, cán bộ phụ trách, ngày bắt đầu); mỗi dự án có một cán bộ phụ trách. | Bước 1 | Cao | PV-01 c1, c2 | Một phần (chưa có sửa, đóng dự án) |
| FR02 | A. Dự án và hồ sơ hộ | Lập hồ sơ hộ bị thu hồi: chủ hộ, khẩu giao ruộng, khẩu phát sinh; người trùng ở hai loại khẩu chỉ tính một lần. | Bước 4 | Cao | PV-02 c2, c4 | Đã cài đặt |
| FR03 | A. Dự án và hồ sơ hộ | Ghi nhận thửa đất thu hồi của từng hộ: số tờ, số thửa, xứ đồng, loại đất, diện tích thu hồi, tổng diện tích hộ sở hữu trên địa bàn. | Bước 4 | Cao | PV-02 c2, c4 | Đã cài đặt |
| FR04 | B. Kiểm đếm và tính bồi thường | Ghi nhận kiểm đếm cây cối, hoa màu, vật kiến trúc; nhập được bằng điện thoại ngoài hiện trường. | Bước 4 | Cao | PV-02 c2, c3, c9 | Đã cài đặt |
| FR05 | B. Kiểm đếm và tính bồi thường | Tính bồi thường về đất = đơn giá đất theo Bảng giá đất x hệ số K x diện tích thu hồi. | Bước 5 | Cao | PV-02 c4; [PL16], [PL21] | Đã cài đặt |
| FR06 | B. Kiểm đếm và tính bồi thường | Tính bồi thường hoa màu, cây cối theo đơn giá trong Thông báo 2461/TB-SNNMT. | Bước 5 | Cao | PV-02 c3, c4 | Đã cài đặt |
| FR07 | B. Kiểm đếm và tính bồi thường | Tính hỗ trợ chuyển đổi nghề = 5 x giá đất nông nghiệp cùng loại x diện tích thu hồi (không vượt hạn mức giao đất nông nghiệp tối đa). | Bước 5 | Cao | PV-02 c4; Điều 16 [PL24] | Đã cài đặt |
| FR08 | B. Kiểm đếm và tính bồi thường | Tính hỗ trợ ổn định đời sống (gạo) = số nhân khẩu x số tháng x 30 kg x giá gạo; số tháng theo tỷ lệ diện tích thu hồi và việc hộ có phải di chuyển chỗ ở hay không. | Bước 5 | Cao | PV-02 c4; Điều 17 [PL24] | Đã cài đặt |
| FR09 | B. Kiểm đếm và tính bồi thường | Lập biểu tổng hợp phương án bồi thường, hỗ trợ cho từng đợt hộ, gồm bản dự thảo và bản chính thức. | Bước 5 | Cao | PV-02 c1, c8 | Đã cài đặt |
| FR10 | B. Kiểm đếm và tính bồi thường | Kiểm tra phương án: đối chiếu số liệu đất, cây, hỗ trợ của từng hộ và báo hộ nào thiếu dữ liệu hoặc tính lệch. | Bước 5-8 | Cao | PV-01 c5, c8 | Đã cài đặt |
| FR11 | C. Theo dõi tiến độ | Theo dõi trạng thái các bước của dự án (chưa làm, đang làm, đã xong, trễ hạn), cập nhật mỗi khi xong một việc. | Bước 1-15 | Cao | PV-01 c2 | Đã cài đặt |
| FR12 | C. Theo dõi tiến độ | Theo dõi bước đang thực hiện của từng hộ. | Bước 2-15 | Cao | PV-02 c6 | Đã cài đặt |
| FR13 | C. Theo dõi tiến độ | Cảnh báo việc đến hạn và trễ hạn, tính theo thời hạn luật định của từng bước (Bảng 3.8) và mốc tổng thời hạn do Ban đặt cho dự án. | Bước 1-15 | Cao | PV-01 c3; PV-02 c5; [PL25] | Đã cài đặt |
| FR14 | C. Theo dõi tiến độ | Kiểm tra quy trình: cảnh báo khi một bước thiếu văn bản, biên bản cần có (họp, niêm yết, lấy ý kiến) trước khi chuyển bước. | Bước 1-15 | Cao | PV-01 c3, c8; PV-02 c5 | Đã cài đặt |
| FR15 | C. Theo dõi tiến độ | Ghi nhận ý kiến của hộ về phương án; với hộ không đồng ý thì ghi quá trình vận động, rồi cưỡng chế nếu cần. | Bước 7, 14, 15 | Trung bình | PV-02 c7 | Đã cài đặt |
| FR16 | C. Theo dõi tiến độ | Ghi nhận trạng thái duyệt: lãnh đạo duyệt kế hoạch; phương án đã thẩm định; UBND đã phê duyệt. | Bước 1, 8, 9 | Trung bình | PV-01 c5; PV-02 c1 | Đã cài đặt |
| FR17 | C. Theo dõi tiến độ | Ghi nhận chi trả: phiếu chi, bảng kê, danh sách chi tiền; tổng chi so với tổng dự toán của dự án. | Bước 12 | Trung bình | PV-03 c1 - c3 | Đã cài đặt |
| FR18 | D. Hồ sơ và báo cáo | Lưu và tra cứu hồ sơ, văn bản theo từng bước và từng hộ (đính kèm tệp). | Bước 1-15 | Trung bình | PV-01 c3, c8 | Đã cài đặt |
| FR19 | D. Hồ sơ và báo cáo | Tự động lập báo cáo tiến độ gửi UBND xã mỗi tuần một lần bằng Word: mục theo tên dự án, tiến độ gạch đầu dòng (chỉ phần GPMB). | Quản lý | Cao | PV-01 c6, c8; Phụ lục B.6 | Đã cài đặt |
| FR20 | D. Hồ sơ và báo cáo | Tạo văn bản (thông báo, giấy mời, biên bản) điền sẵn dữ liệu từ mẫu. | Bước 2-11 | Thấp | (chưa có minh chứng) | Chưa làm |
| FR21 | B. Kiểm đếm và tính bồi thường | Tính thưởng tiến độ bàn giao mặt bằng theo số ngày bàn giao kể từ ngày có quyết định thu hồi đất. | Bước 13 | Trung bình | PV-02 c1; Điều 20 [PL24] | Đã cài đặt |
| FR22 | E. Quản trị hệ thống | Quản lý người dùng: tạo, sửa, khoá và mở khoá tài khoản cán bộ, lãnh đạo; đặt lại mật khẩu. | Quản trị | Cao | Nhận xét của thầy; PV-01 c4 | Đã cài đặt |
| FR23 | E. Quản trị hệ thống | Phân quyền theo ba vai trò (quản trị hệ thống, lãnh đạo Ban, cán bộ GPMB) và gán cán bộ phụ trách từng dự án; cán bộ chỉ sửa dự án mình phụ trách. | Quản trị | Cao | Nhận xét của thầy; PV-01 c2, c4 | Đã cài đặt |
| FR24 | E. Quản trị hệ thống | Quản lý tham số tính: đơn giá đất, hệ số K, hệ số hỗ trợ, giá gạo, bảng đơn giá cây trồng; mỗi tham số có ngày hiệu lực và văn bản căn cứ. | Quản trị | Cao | PV-02 c4; Bảng 3.4 | Đã cài đặt |
| FR25 | E. Quản trị hệ thống | Nhật ký hoạt động: ghi ai sửa gì, lúc nào ở các dữ liệu quan trọng (tiền, trạng thái, phân quyền); quản trị hệ thống xem được. | Quản trị | Trung bình | Phụ lục B.6 (cập nhật không đúng) | Đã cài đặt |
| FR26 | E. Quản trị hệ thống | Đăng nhập, đăng xuất, đổi mật khẩu. | Quản trị | Cao | Yêu cầu hệ thống nhiều người dùng | Đã cài đặt |
