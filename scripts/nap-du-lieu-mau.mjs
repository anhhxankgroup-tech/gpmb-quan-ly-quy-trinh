// Nạp dữ liệu MẪU GIẢ LẬP để chạy thử (không có thông tin của người dân thật).
// Dùng: node --env-file=.env.local scripts/nap-du-lieu-mau.mjs
// Tạo 3 tài khoản mẫu (quản trị, lãnh đạo, cán bộ) với mật khẩu ngẫu nhiên in ra màn hình một lần, và một dự án mẫu.
import { createClient } from '@supabase/supabase-js';
import { randomBytes } from 'node:crypto';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) { console.error('Thiếu NEXT_PUBLIC_SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY (xem .env.example).'); process.exit(1); }
const ad = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
const mk = () => randomBytes(9).toString('base64url');

async function taoTaiKhoan(email, hoTen, vaiTro) {
  const matKhau = mk();
  let id;
  const { data, error } = await ad.auth.admin.createUser({ email, password: matKhau, email_confirm: true, user_metadata: { ho_ten: hoTen } });
  if (error) {
    const ds = await ad.auth.admin.listUsers({ perPage: 200 });
    id = ds.data.users.find((u) => u.email === email)?.id;
    if (!id) throw error;
    await ad.auth.admin.updateUserById(id, { password: matKhau });
  } else id = data.user.id;
  await ad.from('profiles').upsert({ id, ho_ten: hoTen, vai_tro: vaiTro, khoa: false });
  console.log(`${vaiTro.padEnd(9)} ${email}  mật khẩu: ${matKhau}`);
  return id;
}

const quanTri = await taoTaiKhoan('quantri@gpmb-mau.test', 'Quản trị hệ thống (mẫu)', 'quan_tri');
await taoTaiKhoan('lanhdao@gpmb-mau.test', 'Lãnh đạo Ban (mẫu)', 'lanh_dao');
const canBo = await taoTaiKhoan('canbo@gpmb-mau.test', 'Cán bộ GPMB (mẫu)', 'can_bo');

const TEN = 'Dự án mẫu (dữ liệu giả lập)';
const cu = await ad.from('du_an').select('id').eq('ten', TEN);
for (const d of cu.data ?? []) await ad.from('du_an').delete().eq('id', d.id);

const { data: da, error: e1 } = await ad.from('du_an').insert({ ten: TEN, dia_ban: 'Xã mẫu', can_bo_phu_trach: canBo, ngay_bat_dau: '2026-11-01', tong_ngay_toi_da: 60 }).select('id').single();
if (e1) throw e1;
await ad.from('buoc_du_an').insert(Array.from({ length: 15 }, (_, i) => ({ du_an_id: da.id, so_buoc: i + 1 })));
const buoc = (so, trang_thai, bd, ht) => ad.from('buoc_du_an').update({ trang_thai, ngay_bat_dau: bd, ngay_hoan_thanh: ht }).eq('du_an_id', da.id).eq('so_buoc', so);
await buoc(1, 'da_xong', '2026-11-01', '2026-11-03');
await buoc(2, 'da_xong', '2026-11-04', '2026-11-06');
await buoc(3, 'da_xong', '2026-11-07', '2026-11-09');
await buoc(4, 'da_xong', '2026-11-10', '2026-11-20');
await buoc(5, 'da_xong', '2026-11-21', '2026-11-25');
await buoc(6, 'dang_lam', '2026-11-26', null);
await ad.from('giay_to_buoc').insert([
  { du_an_id: da.id, so_buoc: 1, loai: 'Kế hoạch thu hồi đất', ten_tep: 'ke-hoach-mau.pdf', ngay: '2026-11-03' },
  { du_an_id: da.id, so_buoc: 3, loai: 'Thông báo thu hồi đất', ten_tep: 'thong-bao-mau.pdf', ngay: '2026-11-09' },
]);

const ho = async (ma, ten, o) => {
  const { data, error } = await ad.from('ho').insert({ du_an_id: da.id, ma_ho: ma, ten_chu_ho: ten, ...o }).select('id').single();
  if (error) throw error;
  await ad.from('buoc_ho').insert(Array.from({ length: 15 }, (_, i) => ({ ho_id: data.id, so_buoc: i + 1 })));
  return data.id;
};
// Hộ A: ví dụ do cán bộ Ban cung cấp (tên giả) -> tổng 104.228.000 đ
const hoA = await ho('H01', 'Nguyễn Văn A (hộ mẫu)', { dia_chi: 'Thôn mẫu 1', khau_giao: 3, khau_phat_sinh: 4, khau_trung: 0, tong_dien_tich_so_huu: 1000, dot: 1 });
await ad.from('thua_dat').insert({ ho_id: hoA, so_to: '12', so_thua: '34', xu_dong: 'Đồng mẫu', loai_dat: 'Đất trồng lúa', dat_nong_nghiep: true, dien_tich_thu_hoi: 100, don_gia: 155000 });
await ad.from('kiem_dem').insert({ ho_id: hoA, loai: 'hoa_mau', ten: 'Lúa tẻ', don_vi: 'm2', so_luong: 100, don_gia: 7700 });
// Hộ B: cố ý thiếu dữ liệu để thấy cảnh báo kiểm tra phương án
const hoB = await ho('H02', 'Trần Thị B (hộ mẫu, thiếu dữ liệu)', { dia_chi: 'Thôn mẫu 2', khau_giao: 2, khau_phat_sinh: 0, tong_dien_tich_so_huu: 0, dot: 1 });
await ad.from('thua_dat').insert({ ho_id: hoB, so_to: '15', so_thua: '8', loai_dat: 'Đất trồng lúa', dat_nong_nghiep: true, dien_tich_thu_hoi: 250, don_gia: 0 });
await ad.from('nhat_ky').insert({ nguoi_dung: quanTri, hanh_dong: 'INSERT', bang: 'du_lieu_mau', ban_ghi: da.id, noi_dung: { ghi_chu: 'Nạp dữ liệu mẫu bằng tập lệnh' } });
console.log('\nĐã nạp dự án mẫu:', da.id);
