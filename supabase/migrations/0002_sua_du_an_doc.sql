-- Sửa lỗi phát hiện khi chạy kiểm thử tích hợp trên Supabase thật (TC71):
-- chính sách đọc bảng du_an gọi hàm đọc lại chính bảng này nên cán bộ không tạo được dự án (INSERT ... RETURNING).
drop policy if exists du_an_doc on public.du_an;
create policy du_an_doc on public.du_an for select to authenticated
  using (public.vai_tro_hien_tai() in ('lanh_dao', 'quan_tri')
         or (can_bo_phu_trach = auth.uid() and public.vai_tro_hien_tai() = 'can_bo'));
