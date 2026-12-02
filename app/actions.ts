'use server';
// Các thao tác ghi dữ liệu (Server Actions). Quyền thật sự do phân quyền theo dòng (RLS) trong CSDL bảo đảm;
// ở đây chỉ kiểm tra đầu vào và đưa thông báo lỗi dễ hiểu về trang.
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { canDangNhap } from '../lib/auth';
import { supabaseServer } from '../lib/supabase/server';
import { homNay, layThamSo, hoaMau, laHoaMau, thongTinHo, type HoDb, type KiemDemDb, type ThuaDb, thuaDat } from '../lib/du-lieu';
import { tinhHo } from '../lib/engine/tinh-boi-thuong';

const chuoi = (f: FormData, k: string) => String(f.get(k) ?? '').trim();
const so = (f: FormData, k: string, mac = 0) => {
  const v = Number(String(f.get(k) ?? '').replace(',', '.'));
  return Number.isFinite(v) ? v : mac;
};
const coKhong = (f: FormData, k: string) => f.get(k) === 'on' || f.get(k) === 'true';
const ngayHopLe = (s: string) => (/^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null);

function loi(duongDan: string, noiDung: string): never {
  const sep = duongDan.includes('?') ? '&' : '?';
  redirect(`${duongDan}${sep}loi=${encodeURIComponent(noiDung)}`);
}
const dich = (e: { message: string } | null) => {
  if (!e) return null;
  if (/row-level security/i.test(e.message)) return 'Bạn không có quyền thực hiện thao tác này.';
  if (/duplicate|unique/i.test(e.message)) return 'Dữ liệu bị trùng (ví dụ trùng mã hộ trong dự án).';
  if (/check constraint/i.test(e.message)) return 'Dữ liệu không hợp lệ (kiểm tra lại các số và ngày tháng).';
  return e.message;
};

// ---------- Đăng nhập ----------
export async function dangNhap(f: FormData) {
  const sb = await supabaseServer();
  const { error } = await sb.auth.signInWithPassword({ email: chuoi(f, 'email'), password: chuoi(f, 'matkhau') });
  if (error) loi('/login', 'Sai email hoặc mật khẩu.');
  redirect('/');
}

export async function dangXuat() {
  const sb = await supabaseServer();
  await sb.auth.signOut();
  redirect('/login');
}

export async function doiMatKhau(f: FormData) {
  await canDangNhap();
  const mk = chuoi(f, 'matkhau');
  if (mk.length < 8) loi('/', 'Mật khẩu mới phải có ít nhất 8 ký tự.');
  const sb = await supabaseServer();
  const { error } = await sb.auth.updateUser({ password: mk });
  if (error) loi('/', error.message);
  redirect('/?ok=' + encodeURIComponent('Đã đổi mật khẩu.'));
}

// ---------- Luồng A: dự án, hộ, thửa đất ----------
export async function taoDuAn(f: FormData) {
  const hs = await canDangNhap();
  const ten = chuoi(f, 'ten');
  if (!ten) loi('/du-an/moi', 'Tên dự án không được để trống.');
  const sb = await supabaseServer();
  const tong = so(f, 'tong_ngay');
  const { data, error } = await sb
    .from('du_an')
    .insert({
      ten,
      dia_ban: chuoi(f, 'dia_ban'),
      can_bo_phu_trach: hs.id,
      ngay_bat_dau: ngayHopLe(chuoi(f, 'ngay_bat_dau')) ?? homNay(),
      tong_ngay_toi_da: tong > 0 ? Math.round(tong) : null,
    })
    .select('id')
    .single();
  if (error || !data) loi('/du-an/moi', dich(error) ?? 'Không tạo được dự án.');
  const buoc = Array.from({ length: 15 }, (_, i) => ({ du_an_id: data.id, so_buoc: i + 1 }));
  const r = await sb.from('buoc_du_an').insert(buoc);
  if (r.error) loi('/du-an/moi', dich(r.error) ?? 'Không tạo được 15 bước.');
  revalidatePath('/');
  redirect(`/du-an/${data.id}`);
}

export async function taoHo(f: FormData) {
  await canDangNhap();
  const duAn = chuoi(f, 'du_an_id');
  const goc = `/du-an/${duAn}/ho/moi`;
  const ma = chuoi(f, 'ma_ho');
  const ten = chuoi(f, 'ten_chu_ho');
  if (!ma || !ten) loi(goc, 'Mã hộ và tên chủ hộ không được để trống.');
  const sb = await supabaseServer();
  const { data, error } = await sb
    .from('ho')
    .insert({
      du_an_id: duAn,
      ma_ho: ma,
      ten_chu_ho: ten,
      dia_chi: chuoi(f, 'dia_chi'),
      khau_giao: Math.max(0, Math.round(so(f, 'khau_giao'))),
      khau_phat_sinh: Math.max(0, Math.round(so(f, 'khau_phat_sinh'))),
      khau_trung: Math.max(0, Math.round(so(f, 'khau_trung'))),
      tong_dien_tich_so_huu: Math.max(0, so(f, 'tong_dien_tich_so_huu')),
      phai_di_chuyen_cho_o: coKhong(f, 'phai_di_chuyen_cho_o'),
      dot: Math.max(1, Math.round(so(f, 'dot', 1))),
    })
    .select('id')
    .single();
  if (error || !data) loi(goc, dich(error) ?? 'Không tạo được hộ.');
  await sb.from('buoc_ho').insert(Array.from({ length: 15 }, (_, i) => ({ ho_id: data.id, so_buoc: i + 1 })));
  revalidatePath(`/du-an/${duAn}`);
  redirect(`/du-an/${duAn}/ho/${data.id}`);
}

export async function capNhatHo(f: FormData) {
  await canDangNhap();
  const duAn = chuoi(f, 'du_an_id');
  const hoId = chuoi(f, 'ho_id');
  const goc = `/du-an/${duAn}/ho/${hoId}`;
  const sb = await supabaseServer();
  const nb = chuoi(f, 'so_ngay_ban_giao');
  const { error } = await sb
    .from('ho')
    .update({
      ten_chu_ho: chuoi(f, 'ten_chu_ho'),
      dia_chi: chuoi(f, 'dia_chi'),
      khau_giao: Math.max(0, Math.round(so(f, 'khau_giao'))),
      khau_phat_sinh: Math.max(0, Math.round(so(f, 'khau_phat_sinh'))),
      khau_trung: Math.max(0, Math.round(so(f, 'khau_trung'))),
      tong_dien_tich_so_huu: Math.max(0, so(f, 'tong_dien_tich_so_huu')),
      phai_di_chuyen_cho_o: coKhong(f, 'phai_di_chuyen_cho_o'),
      dot: Math.max(1, Math.round(so(f, 'dot', 1))),
      so_ngay_ban_giao: nb === '' ? null : Math.max(0, Math.round(Number(nb))),
    })
    .eq('id', hoId);
  if (error) loi(goc, dich(error)!);
  revalidatePath(goc);
  redirect(goc + '?ok=' + encodeURIComponent('Đã lưu hồ sơ hộ.'));
}

export async function themThua(f: FormData) {
  await canDangNhap();
  const goc = `/du-an/${chuoi(f, 'du_an_id')}/ho/${chuoi(f, 'ho_id')}`;
  const dt = so(f, 'dien_tich_thu_hoi');
  if (dt <= 0) loi(goc, 'Diện tích thu hồi phải lớn hơn 0.');
  const sb = await supabaseServer();
  const { error } = await sb.from('thua_dat').insert({
    ho_id: chuoi(f, 'ho_id'),
    so_to: chuoi(f, 'so_to'),
    so_thua: chuoi(f, 'so_thua'),
    xu_dong: chuoi(f, 'xu_dong'),
    loai_dat: chuoi(f, 'loai_dat') || 'Đất trồng lúa',
    dat_nong_nghiep: coKhong(f, 'dat_nong_nghiep'),
    dien_tich_thu_hoi: dt,
    don_gia: Math.max(0, so(f, 'don_gia')),
  });
  if (error) loi(goc, dich(error)!);
  revalidatePath(goc);
  redirect(goc);
}

export async function xoaThua(f: FormData) {
  await canDangNhap();
  const goc = `/du-an/${chuoi(f, 'du_an_id')}/ho/${chuoi(f, 'ho_id')}`;
  const sb = await supabaseServer();
  const { error } = await sb.from('thua_dat').delete().eq('id', chuoi(f, 'id'));
  if (error) loi(goc, dich(error)!);
  revalidatePath(goc);
  redirect(goc);
}

// ---------- Luồng B: kiểm đếm, tính, lưu phương án ----------
export async function themKiemDem(f: FormData) {
  await canDangNhap();
  const goc = `/du-an/${chuoi(f, 'du_an_id')}/ho/${chuoi(f, 'ho_id')}`;
  const ten = chuoi(f, 'ten');
  const sl = so(f, 'so_luong');
  if (!ten || sl <= 0) loi(goc, 'Tên và số lượng (lớn hơn 0) không được để trống.');
  const sb = await supabaseServer();
  const { error } = await sb.from('kiem_dem').insert({
    ho_id: chuoi(f, 'ho_id'),
    loai: chuoi(f, 'loai') || 'hoa_mau',
    ten,
    don_vi: chuoi(f, 'don_vi') || 'm2',
    so_luong: sl,
    don_gia: Math.max(0, so(f, 'don_gia')),
    ghi_chu: chuoi(f, 'ghi_chu'),
  });
  if (error) loi(goc, dich(error)!);
  revalidatePath(goc);
  redirect(goc);
}

export async function xoaKiemDem(f: FormData) {
  await canDangNhap();
  const goc = `/du-an/${chuoi(f, 'du_an_id')}/ho/${chuoi(f, 'ho_id')}`;
  const sb = await supabaseServer();
  const { error } = await sb.from('kiem_dem').delete().eq('id', chuoi(f, 'id'));
  if (error) loi(goc, dich(error)!);
  revalidatePath(goc);
  redirect(goc);
}

/** Lưu kết quả tính hiện tại thành một phiên bản phương án (FR09). Tính lại ở máy chủ, không tin số liệu gửi từ trình duyệt. */
export async function luuPhuongAn(f: FormData) {
  const hs = await canDangNhap();
  const duAn = chuoi(f, 'du_an_id');
  const hoId = chuoi(f, 'ho_id');
  const goc = `/du-an/${duAn}/ho/${hoId}`;
  const sb = await supabaseServer();
  const [h, t, k, ts, pa] = await Promise.all([
    sb.from('ho').select('*').eq('id', hoId).single(),
    sb.from('thua_dat').select('*').eq('ho_id', hoId),
    sb.from('kiem_dem').select('*').eq('ho_id', hoId),
    layThamSo(sb),
    sb.from('phuong_an').select('phien_ban').eq('ho_id', hoId).order('phien_ban', { ascending: false }).limit(1),
  ]);
  if (h.error || !h.data) loi(goc, 'Không đọc được hồ sơ hộ.');
  const ho = h.data as HoDb;
  const kq = tinhHo(thongTinHo(ho), ((t.data ?? []) as ThuaDb[]).map(thuaDat), ((k.data ?? []) as KiemDemDb[]).filter(laHoaMau).map(hoaMau), ho.so_ngay_ban_giao, ts);
  const phienBan = ((pa.data?.[0]?.phien_ban as number | undefined) ?? 0) + 1;
  const { error } = await sb.from('phuong_an').insert({ ho_id: hoId, phien_ban: phienBan, ket_qua: kq.cacKhoan, tong: kq.tong, tham_so: ts, tao_boi: hs.id });
  if (error) loi(goc, dich(error)!);
  revalidatePath(goc);
  redirect(goc + '?ok=' + encodeURIComponent(`Đã lưu phương án phiên bản ${phienBan}.`));
}

// ---------- Luồng C: tiến độ, giấy tờ, chi trả ----------
export async function capNhatBuocDuAn(f: FormData) {
  await canDangNhap();
  const duAn = chuoi(f, 'du_an_id');
  const goc = `/du-an/${duAn}`;
  const trangThai = chuoi(f, 'trang_thai');
  const bd = ngayHopLe(chuoi(f, 'ngay_bat_dau'));
  let ht = ngayHopLe(chuoi(f, 'ngay_hoan_thanh'));
  if (trangThai === 'da_xong' && !ht) ht = homNay();
  const sb = await supabaseServer();
  const { error } = await sb
    .from('buoc_du_an')
    .update({ trang_thai: trangThai, ngay_bat_dau: bd ?? (trangThai !== 'chua_lam' ? homNay() : null), ngay_hoan_thanh: trangThai === 'da_xong' ? ht : null, ghi_chu: chuoi(f, 'ghi_chu') })
    .eq('du_an_id', duAn)
    .eq('so_buoc', Math.round(so(f, 'so_buoc')));
  if (error) loi(goc, dich(error)!);
  revalidatePath(goc);
  redirect(goc);
}

/** Lãnh đạo duyệt kế hoạch, phương án (FR16). */
export async function duyetBuoc(f: FormData) {
  const hs = await canDangNhap();
  const duAn = chuoi(f, 'du_an_id');
  const goc = `/du-an/${duAn}`;
  if (hs.vaiTro !== 'lanh_dao') loi(goc, 'Chỉ lãnh đạo Ban được duyệt.');
  const sb = await supabaseServer();
  const duyet = chuoi(f, 'duyet') === '1';
  const { error } = await sb
    .from('buoc_du_an')
    .update({ da_duyet: duyet, nguoi_duyet: duyet ? hs.id : null })
    .eq('du_an_id', duAn)
    .eq('so_buoc', Math.round(so(f, 'so_buoc')));
  if (error) loi(goc, dich(error)!);
  revalidatePath(goc);
  redirect(goc);
}

export async function capNhatBuocHo(f: FormData) {
  await canDangNhap();
  const goc = `/du-an/${chuoi(f, 'du_an_id')}/ho/${chuoi(f, 'ho_id')}`;
  const trangThai = chuoi(f, 'trang_thai');
  const bd = ngayHopLe(chuoi(f, 'ngay_bat_dau'));
  let ht = ngayHopLe(chuoi(f, 'ngay_hoan_thanh'));
  if (trangThai === 'da_xong' && !ht) ht = homNay();
  const yKien = chuoi(f, 'y_kien');
  const sb = await supabaseServer();
  const { error } = await sb
    .from('buoc_ho')
    .update({
      trang_thai: trangThai,
      ngay_bat_dau: bd ?? (trangThai !== 'chua_lam' ? homNay() : null),
      ngay_hoan_thanh: trangThai === 'da_xong' ? ht : null,
      y_kien: yKien === '' ? null : yKien,
      ghi_chu: chuoi(f, 'ghi_chu'),
    })
    .eq('ho_id', chuoi(f, 'ho_id'))
    .eq('so_buoc', Math.round(so(f, 'so_buoc')));
  if (error) loi(goc, dich(error)!);
  revalidatePath(goc);
  redirect(goc);
}

export async function themGiayTo(f: FormData) {
  await canDangNhap();
  const duAn = chuoi(f, 'du_an_id');
  const hoId = chuoi(f, 'ho_id');
  const goc = hoId ? `/du-an/${duAn}/ho/${hoId}` : `/du-an/${duAn}`;
  const loaiGiayTo = chuoi(f, 'loai');
  if (!loaiGiayTo) loi(goc, 'Chưa chọn loại giấy tờ.');
  const sb = await supabaseServer();
  const { error } = await sb.from('giay_to_buoc').insert({
    du_an_id: duAn,
    ho_id: hoId || null,
    so_buoc: Math.round(so(f, 'so_buoc')),
    loai: loaiGiayTo,
    ten_tep: chuoi(f, 'ten_tep'),
    duong_dan: chuoi(f, 'duong_dan'),
    ngay: ngayHopLe(chuoi(f, 'ngay')) ?? homNay(),
  });
  if (error) loi(goc, dich(error)!);
  revalidatePath(goc);
  redirect(goc);
}

export async function xoaGiayTo(f: FormData) {
  await canDangNhap();
  const duAn = chuoi(f, 'du_an_id');
  const hoId = chuoi(f, 'ho_id');
  const goc = hoId ? `/du-an/${duAn}/ho/${hoId}` : `/du-an/${duAn}`;
  const sb = await supabaseServer();
  const { error } = await sb.from('giay_to_buoc').delete().eq('id', chuoi(f, 'id'));
  if (error) loi(goc, dich(error)!);
  revalidatePath(goc);
  redirect(goc);
}

export async function themChiTra(f: FormData) {
  await canDangNhap();
  const goc = `/du-an/${chuoi(f, 'du_an_id')}/ho/${chuoi(f, 'ho_id')}`;
  const tienChi = Math.round(so(f, 'so_tien'));
  if (tienChi <= 0) loi(goc, 'Số tiền chi trả phải lớn hơn 0.');
  const sb = await supabaseServer();
  const { error } = await sb.from('chi_tra').insert({
    ho_id: chuoi(f, 'ho_id'),
    so_phieu_chi: chuoi(f, 'so_phieu_chi'),
    so_tien: tienChi,
    ngay: ngayHopLe(chuoi(f, 'ngay')) ?? homNay(),
    nguoi_nhan: chuoi(f, 'nguoi_nhan'),
  });
  if (error) loi(goc, dich(error)!);
  revalidatePath(goc);
  redirect(goc);
}

export async function xoaChiTra(f: FormData) {
  await canDangNhap();
  const goc = `/du-an/${chuoi(f, 'du_an_id')}/ho/${chuoi(f, 'ho_id')}`;
  const sb = await supabaseServer();
  const { error } = await sb.from('chi_tra').delete().eq('id', chuoi(f, 'id'));
  if (error) loi(goc, dich(error)!);
  revalidatePath(goc);
  redirect(goc);
}
