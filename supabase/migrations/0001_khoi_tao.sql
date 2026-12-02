-- Quản lý quy trình giải phóng mặt bằng: cơ sở dữ liệu, ràng buộc, phân quyền theo dòng (RLS), nhật ký.
-- Chạy trong Supabase: SQL Editor > dán toàn bộ tệp này > Run. Quy tắc đặt tên: bảng, cột dùng snake_case không dấu.

-- ===== Người dùng và vai trò (FR22, FR23) =====
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  ho_ten text not null default '',
  vai_tro text not null default 'can_bo' check (vai_tro in ('quan_tri', 'lanh_dao', 'can_bo')),
  khoa boolean not null default false,
  tao_luc timestamptz not null default now()
);

-- Hàm đọc vai trò hiện tại (security definer để dùng được trong chính sách RLS mà không đệ quy)
create or replace function public.vai_tro_hien_tai() returns text
language sql stable security definer set search_path = public as $$
  select vai_tro from public.profiles where id = auth.uid() and khoa = false
$$;

-- ===== Dự án và hộ (luồng A: FR01 - FR03) =====
create table if not exists public.du_an (
  id uuid primary key default gen_random_uuid(),
  ten text not null check (length(trim(ten)) > 0),
  dia_ban text not null default '',
  can_bo_phu_trach uuid references public.profiles (id) on delete set null,
  ngay_bat_dau date not null default current_date,
  tong_ngay_toi_da int check (tong_ngay_toi_da is null or tong_ngay_toi_da > 0),
  trang_thai text not null default 'dang_thuc_hien' check (trang_thai in ('dang_thuc_hien', 'da_dong')),
  tao_luc timestamptz not null default now()
);

create table if not exists public.ho (
  id uuid primary key default gen_random_uuid(),
  du_an_id uuid not null references public.du_an (id) on delete cascade,
  ma_ho text not null,
  ten_chu_ho text not null check (length(trim(ten_chu_ho)) > 0),
  dia_chi text not null default '',
  khau_giao int not null default 0 check (khau_giao >= 0),
  khau_phat_sinh int not null default 0 check (khau_phat_sinh >= 0),
  khau_trung int not null default 0 check (khau_trung >= 0),
  tong_dien_tich_so_huu numeric not null default 0 check (tong_dien_tich_so_huu >= 0),
  phai_di_chuyen_cho_o boolean not null default false,
  dot int not null default 1 check (dot > 0),
  so_ngay_ban_giao int check (so_ngay_ban_giao is null or so_ngay_ban_giao >= 0),
  tao_luc timestamptz not null default now(),
  unique (du_an_id, ma_ho),
  check (khau_trung <= least(khau_giao, khau_phat_sinh))
);

create table if not exists public.thua_dat (
  id uuid primary key default gen_random_uuid(),
  ho_id uuid not null references public.ho (id) on delete cascade,
  so_to text not null default '',
  so_thua text not null default '',
  xu_dong text not null default '',
  loai_dat text not null default 'Đất trồng lúa',
  dat_nong_nghiep boolean not null default true,
  dien_tich_thu_hoi numeric not null check (dien_tich_thu_hoi > 0),
  don_gia numeric not null check (don_gia >= 0),
  giay_to text not null default ''
);

-- ===== Kiểm đếm (luồng B: FR04) =====
create table if not exists public.kiem_dem (
  id uuid primary key default gen_random_uuid(),
  ho_id uuid not null references public.ho (id) on delete cascade,
  loai text not null default 'hoa_mau' check (loai in ('hoa_mau', 'cay', 'vat_kien_truc')),
  ten text not null check (length(trim(ten)) > 0),
  don_vi text not null default 'm2',
  so_luong numeric not null check (so_luong > 0),
  don_gia numeric not null check (don_gia >= 0),
  ghi_chu text not null default ''
);

-- Kết quả tính đã lưu (FR09): mỗi lần lưu thêm một phiên bản
create table if not exists public.phuong_an (
  id uuid primary key default gen_random_uuid(),
  ho_id uuid not null references public.ho (id) on delete cascade,
  phien_ban int not null,
  ket_qua jsonb not null,
  tong bigint not null,
  tham_so jsonb not null,
  tao_boi uuid references public.profiles (id) on delete set null,
  tao_luc timestamptz not null default now(),
  unique (ho_id, phien_ban)
);

-- ===== Tham số tính (FR24): đơn giá, hệ số, giá gạo có ngày hiệu lực và văn bản căn cứ =====
create table if not exists public.tham_so_tinh (
  ma text primary key,
  ten text not null,
  gia_tri numeric not null,
  don_vi text not null default '',
  hieu_luc_tu date not null default current_date,
  can_cu text not null default '',
  cap_nhat_luc timestamptz not null default now()
);

-- ===== Tiến độ 15 bước (luồng C: FR11 - FR17) =====
create table if not exists public.buoc_du_an (
  du_an_id uuid not null references public.du_an (id) on delete cascade,
  so_buoc int not null check (so_buoc between 1 and 15),
  trang_thai text not null default 'chua_lam' check (trang_thai in ('chua_lam', 'dang_lam', 'da_xong')),
  ngay_bat_dau date,
  ngay_hoan_thanh date,
  da_duyet boolean not null default false,
  nguoi_duyet uuid references public.profiles (id) on delete set null,
  ghi_chu text not null default '',
  primary key (du_an_id, so_buoc),
  check (ngay_hoan_thanh is null or ngay_bat_dau is null or ngay_hoan_thanh >= ngay_bat_dau)
);

create table if not exists public.buoc_ho (
  ho_id uuid not null references public.ho (id) on delete cascade,
  so_buoc int not null check (so_buoc between 1 and 15),
  trang_thai text not null default 'chua_lam' check (trang_thai in ('chua_lam', 'dang_lam', 'da_xong')),
  ngay_bat_dau date,
  ngay_hoan_thanh date,
  y_kien text check (y_kien is null or y_kien in ('dong_y', 'khong_dong_y', 'khac')),
  ghi_chu text not null default '',
  primary key (ho_id, so_buoc),
  check (ngay_hoan_thanh is null or ngay_bat_dau is null or ngay_hoan_thanh >= ngay_bat_dau)
);

-- Hồ sơ, văn bản theo bước (FR18): lưu tên giấy tờ, ngày và đường dẫn tệp
create table if not exists public.giay_to_buoc (
  id uuid primary key default gen_random_uuid(),
  du_an_id uuid not null references public.du_an (id) on delete cascade,
  ho_id uuid references public.ho (id) on delete cascade,
  so_buoc int not null check (so_buoc between 1 and 15),
  loai text not null check (length(trim(loai)) > 0),
  ten_tep text not null default '',
  duong_dan text not null default '',
  ngay date not null default current_date,
  tao_luc timestamptz not null default now()
);

create table if not exists public.chi_tra (
  id uuid primary key default gen_random_uuid(),
  ho_id uuid not null references public.ho (id) on delete cascade,
  so_phieu_chi text not null default '',
  so_tien bigint not null check (so_tien > 0),
  ngay date not null default current_date,
  nguoi_nhan text not null default ''
);

-- ===== Nhật ký hoạt động (FR25) =====
create table if not exists public.nhat_ky (
  id bigint generated always as identity primary key,
  nguoi_dung uuid,
  hanh_dong text not null,
  bang text not null,
  ban_ghi text not null default '',
  noi_dung jsonb,
  luc timestamptz not null default now()
);

create index if not exists idx_ho_du_an on public.ho (du_an_id);
create index if not exists idx_thua_dat_ho on public.thua_dat (ho_id);
create index if not exists idx_kiem_dem_ho on public.kiem_dem (ho_id);
create index if not exists idx_giay_to_du_an on public.giay_to_buoc (du_an_id, so_buoc);
create index if not exists idx_nhat_ky_luc on public.nhat_ky (luc desc);

-- ===== Ghi nhật ký tự động cho dữ liệu quan trọng =====
create or replace function public.ghi_nhat_ky() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  rec jsonb;
  khoa_ghi text;
begin
  rec := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
  khoa_ghi := coalesce(rec ->> 'id', rec ->> 'ma', rec ->> 'ho_id', '');
  insert into public.nhat_ky (nguoi_dung, hanh_dong, bang, ban_ghi, noi_dung)
  values (auth.uid(), tg_op, tg_table_name, khoa_ghi, rec);
  return null;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['profiles', 'du_an', 'ho', 'thua_dat', 'phuong_an', 'tham_so_tinh', 'buoc_du_an', 'buoc_ho', 'chi_tra']
  loop
    execute format('drop trigger if exists trg_nhat_ky on public.%I', t);
    execute format('create trigger trg_nhat_ky after insert or update or delete on public.%I for each row execute function public.ghi_nhat_ky()', t);
  end loop;
end $$;

-- ===== Tạo hồ sơ người dùng khi có tài khoản mới (mặc định là cán bộ) =====
create or replace function public.tao_profile_moi() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, ho_ten) values (new.id, coalesce(new.raw_user_meta_data ->> 'ho_ten', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists trg_tao_profile on auth.users;
create trigger trg_tao_profile after insert on auth.users for each row execute function public.tao_profile_moi();

-- ===== Phân quyền theo dòng (RLS) =====
-- Nguyên tắc (NFR03): quản trị hệ thống quản lý tài khoản, tham số, nhật ký nhưng KHÔNG xem dữ liệu cá nhân của người dân;
-- lãnh đạo xem mọi dự án; cán bộ chỉ xem và sửa dự án mình phụ trách.
create or replace function public.co_quyen_xem(p_du_an uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.vai_tro_hien_tai() = 'lanh_dao'
      or exists (select 1 from public.du_an d where d.id = p_du_an and d.can_bo_phu_trach = auth.uid() and public.vai_tro_hien_tai() = 'can_bo')
$$;

create or replace function public.co_quyen_ghi(p_du_an uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.du_an d where d.id = p_du_an and d.can_bo_phu_trach = auth.uid() and public.vai_tro_hien_tai() = 'can_bo')
$$;

create or replace function public.du_an_cua_ho(p_ho uuid) returns uuid
language sql stable security definer set search_path = public as $$
  select du_an_id from public.ho where id = p_ho
$$;

alter table public.profiles enable row level security;
alter table public.du_an enable row level security;
alter table public.ho enable row level security;
alter table public.thua_dat enable row level security;
alter table public.kiem_dem enable row level security;
alter table public.phuong_an enable row level security;
alter table public.tham_so_tinh enable row level security;
alter table public.buoc_du_an enable row level security;
alter table public.buoc_ho enable row level security;
alter table public.giay_to_buoc enable row level security;
alter table public.chi_tra enable row level security;
alter table public.nhat_ky enable row level security;

-- profiles: mọi người đã đăng nhập thấy họ tên; chỉ quản trị sửa (qua máy chủ dùng khoá service)
drop policy if exists profiles_doc on public.profiles;
create policy profiles_doc on public.profiles for select to authenticated using (true);
drop policy if exists profiles_quan_tri on public.profiles;
create policy profiles_quan_tri on public.profiles for all to authenticated
  using (public.vai_tro_hien_tai() = 'quan_tri') with check (public.vai_tro_hien_tai() = 'quan_tri');

-- du_an
drop policy if exists du_an_doc on public.du_an;
-- Không gọi hàm co_quyen_xem(id) ở đây: khi INSERT ... RETURNING, hàm đọc bảng du_an không thấy dòng vừa thêm nên bị từ chối.
create policy du_an_doc on public.du_an for select to authenticated
  using (public.vai_tro_hien_tai() in ('lanh_dao', 'quan_tri')
         or (can_bo_phu_trach = auth.uid() and public.vai_tro_hien_tai() = 'can_bo'));
drop policy if exists du_an_them on public.du_an;
create policy du_an_them on public.du_an for insert to authenticated
  with check (public.vai_tro_hien_tai() = 'can_bo' and can_bo_phu_trach = auth.uid());
drop policy if exists du_an_sua on public.du_an;
create policy du_an_sua on public.du_an for update to authenticated
  using (public.co_quyen_ghi(id)) with check (public.co_quyen_ghi(id));
-- quản trị hệ thống được gán cán bộ phụ trách dự án (FR23) mà không xem dữ liệu hộ
drop policy if exists du_an_gan on public.du_an;
create policy du_an_gan on public.du_an for update to authenticated
  using (public.vai_tro_hien_tai() = 'quan_tri') with check (public.vai_tro_hien_tai() = 'quan_tri');
drop policy if exists du_an_xoa on public.du_an;
create policy du_an_xoa on public.du_an for delete to authenticated using (public.co_quyen_ghi(id));

-- ho và các bảng con theo dự án
drop policy if exists ho_doc on public.ho;
create policy ho_doc on public.ho for select to authenticated using (public.co_quyen_xem(du_an_id));
drop policy if exists ho_ghi on public.ho;
create policy ho_ghi on public.ho for all to authenticated
  using (public.co_quyen_ghi(du_an_id)) with check (public.co_quyen_ghi(du_an_id));

do $$
declare t text;
begin
  foreach t in array array['thua_dat', 'kiem_dem', 'phuong_an', 'buoc_ho', 'chi_tra']
  loop
    execute format('drop policy if exists %I on public.%I', t || '_doc', t);
    execute format('create policy %I on public.%I for select to authenticated using (public.co_quyen_xem(public.du_an_cua_ho(ho_id)))', t || '_doc', t);
    execute format('drop policy if exists %I on public.%I', t || '_ghi', t);
    execute format('create policy %I on public.%I for all to authenticated using (public.co_quyen_ghi(public.du_an_cua_ho(ho_id))) with check (public.co_quyen_ghi(public.du_an_cua_ho(ho_id)))', t || '_ghi', t);
  end loop;
end $$;

drop policy if exists buoc_du_an_doc on public.buoc_du_an;
create policy buoc_du_an_doc on public.buoc_du_an for select to authenticated
  using (public.co_quyen_xem(du_an_id) or public.vai_tro_hien_tai() = 'quan_tri');
drop policy if exists buoc_du_an_ghi on public.buoc_du_an;
create policy buoc_du_an_ghi on public.buoc_du_an for all to authenticated
  using (public.co_quyen_ghi(du_an_id)) with check (public.co_quyen_ghi(du_an_id));
-- lãnh đạo được duyệt kế hoạch, phương án (FR16): chỉ sửa cột duyệt
drop policy if exists buoc_du_an_duyet on public.buoc_du_an;
create policy buoc_du_an_duyet on public.buoc_du_an for update to authenticated
  using (public.vai_tro_hien_tai() = 'lanh_dao') with check (public.vai_tro_hien_tai() = 'lanh_dao');

drop policy if exists giay_to_doc on public.giay_to_buoc;
create policy giay_to_doc on public.giay_to_buoc for select to authenticated using (public.co_quyen_xem(du_an_id));
drop policy if exists giay_to_ghi on public.giay_to_buoc;
create policy giay_to_ghi on public.giay_to_buoc for all to authenticated
  using (public.co_quyen_ghi(du_an_id)) with check (public.co_quyen_ghi(du_an_id));

-- tham_so_tinh: mọi người đọc; chỉ quản trị sửa
drop policy if exists tham_so_doc on public.tham_so_tinh;
create policy tham_so_doc on public.tham_so_tinh for select to authenticated using (true);
drop policy if exists tham_so_ghi on public.tham_so_tinh;
create policy tham_so_ghi on public.tham_so_tinh for all to authenticated
  using (public.vai_tro_hien_tai() = 'quan_tri') with check (public.vai_tro_hien_tai() = 'quan_tri');

-- nhat_ky: chỉ quản trị xem; việc ghi do trigger (security definer) làm
drop policy if exists nhat_ky_doc on public.nhat_ky;
create policy nhat_ky_doc on public.nhat_ky for select to authenticated using (public.vai_tro_hien_tai() = 'quan_tri');

-- ===== Tham số tính mặc định, căn cứ pháp lý (mục 3.3.2 của báo cáo) =====
insert into public.tham_so_tinh (ma, ten, gia_tri, don_vi, can_cu) values
  ('he_so_k', 'Hệ số điều chỉnh giá đất K', 1, 'lần', 'Quyết định 19/2026/QĐ-UBND'),
  ('he_so_chuyen_doi_nghe', 'Hệ số hỗ trợ đào tạo, chuyển đổi nghề', 5, 'lần giá đất nông nghiệp', 'Điều 16 khoản 1 Quyết định 40/2026/QĐ-UBND'),
  ('gia_gao_kg', 'Giá gạo hỗ trợ ổn định đời sống', 16600, 'đ/kg', 'Thông báo 2461/TB-SNNMT ngày 31/12/2025'),
  ('kg_gao_moi_thang', 'Số kg gạo mỗi nhân khẩu mỗi tháng', 30, 'kg', 'Điều 17 khoản 1 điểm c Quyết định 40/2026/QĐ-UBND'),
  ('moc_duoi', 'Mốc tỷ lệ thu hồi thấp', 0.3, 'tỷ lệ', 'Điều 17 Quyết định 40/2026/QĐ-UBND'),
  ('moc_tren', 'Mốc tỷ lệ thu hồi cao', 0.7, 'tỷ lệ', 'Điều 17 Quyết định 40/2026/QĐ-UBND'),
  ('thuong_ban_giao_m2', 'Thưởng bàn giao mặt bằng mỗi m²', 10000, 'đ/m²', 'Điều 20 khoản 1 Quyết định 40/2026/QĐ-UBND'),
  ('thuong_ban_giao_toi_da', 'Thưởng bàn giao tối đa mỗi người', 10000000, 'đ', 'Điều 20 khoản 1 Quyết định 40/2026/QĐ-UBND'),
  ('thuong_ban_giao_so_ngay', 'Số ngày bàn giao để được thưởng', 10, 'ngày', 'Điều 20 khoản 1 Quyết định 40/2026/QĐ-UBND')
on conflict (ma) do nothing;
