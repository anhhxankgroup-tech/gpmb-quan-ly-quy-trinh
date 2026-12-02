# Báo cáo kiểm thử

Ngày chạy: 2026-12-02. Công cụ: Vitest (lệnh `npm test`). Kết quả là kết quả chạy thật, sinh tự động bởi `scripts/bao-cao-kiem-thu.mjs`.

**Đã chạy 56 ca: đạt 56, hỏng 0, tỷ lệ đạt 100.0%.** Có 11 ca chưa chạy (kiểm thử tích hợp cần khoá Supabase, xem README).

| Mã | Nhóm | Nội dung ca kiểm thử | Tệp | Kết quả |
|---|---|---|---|---|
| TC01 | Bộ tính bồi thường, hỗ trợ (NFR01, FR05 - FR08, FR21) | ví dụ hộ ông A ra đúng 104.228.000 đ | engine.test.ts | ĐẠT |
| TC02 | Bộ tính bồi thường, hỗ trợ (NFR01, FR05 - FR08, FR21) | từng khoản của hộ ông A (FR05 - FR08) | engine.test.ts | ĐẠT |
| TC03 | Bộ tính bồi thường, hỗ trợ (NFR01, FR05 - FR08, FR21) | bồi thường đất nhân hệ số K (FR05) | engine.test.ts | ĐẠT |
| TC04 | Bộ tính bồi thường, hỗ trợ (NFR01, FR05 - FR08, FR21) | hỗ trợ chuyển đổi nghề: 5 x giá đất nông nghiệp (FR07), 775.000 đ/m² | engine.test.ts | ĐẠT |
| TC05 | Bộ tính bồi thường, hỗ trợ (NFR01, FR05 - FR08, FR21) | đất không phải nông nghiệp không được hỗ trợ chuyển đổi nghề (FR07) | engine.test.ts | ĐẠT |
| TC06 | Bộ tính bồi thường, hỗ trợ (NFR01, FR05 - FR08, FR21) | khẩu trùng chỉ tính một lần (FR02, FR08) | engine.test.ts | ĐẠT |
| TC07 | Bộ tính bồi thường, hỗ trợ (NFR01, FR05 - FR08, FR21) | số tháng ổn định đời sống theo tỷ lệ thu hồi, không phải di chuyển (FR08) | engine.test.ts | ĐẠT |
| TC08 | Bộ tính bồi thường, hỗ trợ (NFR01, FR05 - FR08, FR21) | phải di chuyển chỗ ở thì gấp đôi thời gian (Điều 17) | engine.test.ts | ĐẠT |
| TC09 | Bộ tính bồi thường, hỗ trợ (NFR01, FR05 - FR08, FR21) | tỷ lệ thu hồi khi chưa có tổng diện tích bằng 0, không lỗi chia cho 0 | engine.test.ts | ĐẠT |
| TC10 | Bộ tính bồi thường, hỗ trợ (NFR01, FR05 - FR08, FR21) | hỗ trợ gạo dùng tham số, đổi giá gạo thì đổi kết quả (FR24) | engine.test.ts | ĐẠT |
| TC11 | Bộ tính bồi thường, hỗ trợ (NFR01, FR05 - FR08, FR21) | thưởng bàn giao trong 10 ngày: 10.000 đ/m², tối đa 10 triệu (FR21) | engine.test.ts | ĐẠT |
| TC12 | Bộ tính bồi thường, hỗ trợ (NFR01, FR05 - FR08, FR21) | bàn giao quá 10 ngày hoặc chưa bàn giao không được thưởng (FR21) | engine.test.ts | ĐẠT |
| TC13 | Bộ tính bồi thường, hỗ trợ (NFR01, FR05 - FR08, FR21) | kết quả liệt kê từng bước tính để cán bộ đối chiếu (tính quan sát được) | engine.test.ts | ĐẠT |
| TC14 | Bộ tính bồi thường, hỗ trợ (NFR01, FR05 - FR08, FR21) | hộ có hai thửa: cộng đủ cả hai (FR03, FR05) | engine.test.ts | ĐẠT |
| TC15 | Theo dõi 15 bước (FR11 - FR14) | có đủ 15 bước theo Quyết định 105/2026 | engine.test.ts | ĐẠT |
| TC16 | Theo dõi 15 bước (FR11 - FR14) | thời hạn luật định: niêm yết 10 ngày, lấy ý kiến 30, thẩm định 30 (FR13) | engine.test.ts | ĐẠT |
| TC17 | Theo dõi 15 bước (FR11 - FR14) | hạn chót = ngày bắt đầu + thời hạn (FR13) | engine.test.ts | ĐẠT |
| TC18 | Theo dõi 15 bước (FR11 - FR14) | cộng ngày qua cuối tháng, cuối năm | engine.test.ts | ĐẠT |
| TC19 | Theo dõi 15 bước (FR11 - FR14) | bước quá hạn hiển thị trễ hạn, bước đã xong thì không (FR13) | engine.test.ts | ĐẠT |
| TC20 | Theo dõi 15 bước (FR11 - FR14) | đúng hạn chót chưa tính là trễ (biên) | engine.test.ts | ĐẠT |
| TC21 | Theo dõi 15 bước (FR11 - FR14) | cảnh báo sắp đến hạn khi còn không quá 3 ngày (FR13) | engine.test.ts | ĐẠT |
| TC22 | Theo dõi 15 bước (FR11 - FR14) | cảnh báo nhảy bước: làm bước 6 khi bước 5 chưa xong (FR14) | engine.test.ts | ĐẠT |
| TC23 | Theo dõi 15 bước (FR11 - FR14) | cảnh báo thiếu biên bản họp ở bước 2 đã xong (FR14, PV-01 c3) | engine.test.ts | ĐẠT |
| TC24 | Theo dõi 15 bước (FR11 - FR14) | có đủ giấy tờ thì không cảnh báo thiếu (FR14) | engine.test.ts | ĐẠT |
| TC25 | Theo dõi 15 bước (FR11 - FR14) | bước 14, 15 tuỳ chọn không bị coi là nhảy bước hay thiếu bước | engine.test.ts | ĐẠT |
| TC26 | Theo dõi 15 bước (FR11 - FR14) | vượt mốc tổng thời hạn do Ban đặt (FR13) | engine.test.ts | ĐẠT |
| TC27 | Theo dõi 15 bước (FR11 - FR14) | tỷ lệ hoàn thành tính trên 13 bước bắt buộc (FR11) | engine.test.ts | ĐẠT |
| TC28 | Kiểm tra phương án và tổng hợp (FR09, FR10) | hộ hợp lệ không có vấn đề (FR10) | engine.test.ts | ĐẠT |
| TC29 | Kiểm tra phương án và tổng hợp (FR09, FR10) | phát hiện hộ chưa có thửa đất (FR10) | engine.test.ts | ĐẠT |
| TC30 | Kiểm tra phương án và tổng hợp (FR09, FR10) | phát hiện diện tích thu hồi lớn hơn diện tích sở hữu (FR10) | engine.test.ts | ĐẠT |
| TC31 | Kiểm tra phương án và tổng hợp (FR09, FR10) | cảnh báo thiếu tổng diện tích sở hữu và thiếu nhân khẩu (FR10) | engine.test.ts | ĐẠT |
| TC32 | Kiểm tra phương án và tổng hợp (FR09, FR10) | phát hiện đơn giá đất bằng 0 (FR10) | engine.test.ts | ĐẠT |
| TC33 | Kiểm tra phương án và tổng hợp (FR09, FR10) | tổng hợp theo đợt cộng đúng số hộ và tiền (FR09) | engine.test.ts | ĐẠT |
| TC34 | Báo cáo tuần (FR19) | báo cáo gạch đầu dòng theo từng dự án, chỉ phần GPMB | engine.test.ts | ĐẠT |
| TC40 | Cơ sở dữ liệu: cấu trúc và ràng buộc (NFR04) | có tài khoản mới thì tự tạo hồ sơ với vai trò mặc định là cán bộ (FR22) | db.test.ts | ĐẠT |
| TC41 | Cơ sở dữ liệu: cấu trúc và ràng buộc (NFR04) | tham số tính mặc định có đủ 9 mục kèm văn bản căn cứ (FR24) | db.test.ts | ĐẠT |
| TC42 | Cơ sở dữ liệu: cấu trúc và ràng buộc (NFR04) | không cho trùng mã hộ trong một dự án (FR02) | db.test.ts | ĐẠT |
| TC43 | Cơ sở dữ liệu: cấu trúc và ràng buộc (NFR04) | khẩu trùng không được lớn hơn số khẩu mỗi loại (FR02) | db.test.ts | ĐẠT |
| TC44 | Cơ sở dữ liệu: cấu trúc và ràng buộc (NFR04) | diện tích thu hồi phải lớn hơn 0 (FR03) | db.test.ts | ĐẠT |
| TC45 | Cơ sở dữ liệu: cấu trúc và ràng buộc (NFR04) | số bước phải từ 1 đến 15 (FR11) | db.test.ts | ĐẠT |
| TC46 | Cơ sở dữ liệu: cấu trúc và ràng buộc (NFR04) | ngày hoàn thành không trước ngày bắt đầu (FR11) | db.test.ts | ĐẠT |
| TC47 | Cơ sở dữ liệu: cấu trúc và ràng buộc (NFR04) | số tiền chi trả phải lớn hơn 0 (FR17) | db.test.ts | ĐẠT |
| TC48 | Cơ sở dữ liệu: cấu trúc và ràng buộc (NFR04) | xoá dự án thì xoá luôn hộ và thửa đất của dự án (toàn vẹn tham chiếu) | db.test.ts | ĐẠT |
| TC50 | Phân quyền theo dòng (FR23, NFR03) | cán bộ phụ trách thấy hộ của dự án mình | db.test.ts | ĐẠT |
| TC51 | Phân quyền theo dòng (FR23, NFR03) | cán bộ khác không thấy hộ của dự án người khác (dữ liệu cá nhân) | db.test.ts | ĐẠT |
| TC52 | Phân quyền theo dòng (FR23, NFR03) | lãnh đạo thấy hộ của mọi dự án | db.test.ts | ĐẠT |
| TC53 | Phân quyền theo dòng (FR23, NFR03) | quản trị hệ thống không xem được dữ liệu cá nhân của hộ | db.test.ts | ĐẠT |
| TC54 | Phân quyền theo dòng (FR23, NFR03) | cán bộ khác không sửa được hộ của dự án người khác | db.test.ts | ĐẠT |
| TC55 | Phân quyền theo dòng (FR23, NFR03) | cán bộ không tạo được dự án mang tên người khác phụ trách | db.test.ts | ĐẠT |
| TC56 | Phân quyền theo dòng (FR23, NFR03) | cán bộ tạo được dự án do mình phụ trách (FR01) | db.test.ts | ĐẠT |
| TC57 | Phân quyền theo dòng (FR23, NFR03) | cán bộ không sửa được tham số tính, quản trị sửa được (FR24) | db.test.ts | ĐẠT |
| TC58 | Phân quyền theo dòng (FR23, NFR03) | quản trị gán cán bộ phụ trách dự án (FR23) nhưng cán bộ thường thì không đổi được | db.test.ts | ĐẠT |
| TC59 | Phân quyền theo dòng (FR23, NFR03) | lãnh đạo duyệt được bước của dự án nhưng không sửa được hộ (FR16) | db.test.ts | ĐẠT |
| TC60 | Nhật ký hoạt động (FR25) | sửa hộ được ghi nhật ký kèm người sửa | db.test.ts | ĐẠT |
| TC61 | Nhật ký hoạt động (FR25) | chỉ quản trị xem được nhật ký | db.test.ts | ĐẠT |
| TC62 | Nhật ký hoạt động (FR25) | cán bộ không xoá hay sửa được nhật ký | db.test.ts | ĐẠT |
| TC70 | Tích hợp trên Supabase thật (luồng A, B, C và quản trị) | đăng nhập đúng vào được, sai mật khẩu bị từ chối (FR26) | tich-hop.test.ts | CHƯA CHẠY |
| TC71 | Tích hợp trên Supabase thật (luồng A, B, C và quản trị) | cán bộ tạo dự án và 15 bước (FR01) | tich-hop.test.ts | CHƯA CHẠY |
| TC72 | Tích hợp trên Supabase thật (luồng A, B, C và quản trị) | lập hồ sơ hộ, thửa đất, kiểm đếm; tính ra đúng 104.228.000 đ (FR02 - FR08, NFR01) | tich-hop.test.ts | CHƯA CHẠY |
| TC73 | Tích hợp trên Supabase thật (luồng A, B, C và quản trị) | lưu phương án thành phiên bản, không trùng phiên bản (FR09) | tich-hop.test.ts | CHƯA CHẠY |
| TC74 | Tích hợp trên Supabase thật (luồng A, B, C và quản trị) | cập nhật bước của hộ và dự án (FR11, FR12) | tich-hop.test.ts | CHƯA CHẠY |
| TC75 | Tích hợp trên Supabase thật (luồng A, B, C và quản trị) | ghi nhận chi trả và giấy tờ theo bước (FR17, FR18) | tich-hop.test.ts | CHƯA CHẠY |
| TC76 | Tích hợp trên Supabase thật (luồng A, B, C và quản trị) | cán bộ khác không thấy và không sửa được dữ liệu hộ (NFR03) | tich-hop.test.ts | CHƯA CHẠY |
| TC77 | Tích hợp trên Supabase thật (luồng A, B, C và quản trị) | lãnh đạo xem được mọi dự án và duyệt được bước (FR16) | tich-hop.test.ts | CHƯA CHẠY |
| TC78 | Tích hợp trên Supabase thật (luồng A, B, C và quản trị) | quản trị không xem được dữ liệu hộ nhưng đọc được tham số và nhật ký (FR22 - FR25, NFR03) | tich-hop.test.ts | CHƯA CHẠY |
| TC79 | Tích hợp trên Supabase thật (luồng A, B, C và quản trị) | quản trị sửa được tham số, cán bộ thì không (FR24) | tich-hop.test.ts | CHƯA CHẠY |
| TC80 | Tích hợp trên Supabase thật (luồng A, B, C và quản trị) | tài khoản bị khoá không còn dữ liệu (FR22) | tich-hop.test.ts | CHƯA CHẠY |
