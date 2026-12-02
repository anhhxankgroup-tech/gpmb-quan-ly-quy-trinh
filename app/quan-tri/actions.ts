'use server';
// Thao tác của quản trị hệ thống (FR22 - FR25). Mỗi hàm kiểm tra vai trò quản trị rồi mới dùng khoá service để tạo tài khoản.
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { canVaiTro } from '../../lib/auth';
import { supabaseAdmin } from '../../lib/supabase/admin';
import { supabaseServer } from '../../lib/supabase/server';

const chuoi = (f: FormData, k: string) => String(f.get(k) ?? '').trim();
const VAI_TRO = ['quan_tri', 'lanh_dao', 'can_bo'];
function loi(noiDung: string): never {
  redirect('/quan-tri?loi=' + encodeURIComponent(noiDung));
}
const ok = (noiDung: string): never => redirect('/quan-tri?ok=' + encodeURIComponent(noiDung));

export async function taoNguoiDung(f: FormData) {
  await canVaiTro('quan_tri');
  const email = chuoi(f, 'email');
  const mk = chuoi(f, 'matkhau');
  const vaiTro = chuoi(f, 'vai_tro');
  if (!email || mk.length < 8) loi('Cần email và mật khẩu từ 8 ký tự.');
  if (!VAI_TRO.includes(vaiTro)) loi('Vai trò không hợp lệ.');
  const ad = supabaseAdmin();
  const { data, error } = await ad.auth.admin.createUser({ email, password: mk, email_confirm: true, user_metadata: { ho_ten: chuoi(f, 'ho_ten') } });
  if (error || !data.user) loi(error?.message ?? 'Không tạo được tài khoản.');
  const r = await ad.from('profiles').upsert({ id: data.user.id, ho_ten: chuoi(f, 'ho_ten'), vai_tro: vaiTro });
  if (r.error) loi(r.error.message);
  revalidatePath('/quan-tri');
  ok('Đã tạo tài khoản ' + email);
}

export async function doiVaiTro(f: FormData) {
  const hs = await canVaiTro('quan_tri');
  const id = chuoi(f, 'id');
  const vaiTro = chuoi(f, 'vai_tro');
  if (!VAI_TRO.includes(vaiTro)) loi('Vai trò không hợp lệ.');
  if (id === hs.id && vaiTro !== 'quan_tri') loi('Không tự hạ quyền của chính mình.');
  const sb = await supabaseServer();
  const { error } = await sb.from('profiles').update({ vai_tro: vaiTro }).eq('id', id);
  if (error) loi(error.message);
  revalidatePath('/quan-tri');
  ok('Đã đổi vai trò.');
}

export async function khoaNguoiDung(f: FormData) {
  const hs = await canVaiTro('quan_tri');
  const id = chuoi(f, 'id');
  if (id === hs.id) loi('Không tự khoá tài khoản của chính mình.');
  const khoa = chuoi(f, 'khoa') === '1';
  const sb = await supabaseServer();
  const { error } = await sb.from('profiles').update({ khoa }).eq('id', id);
  if (error) loi(error.message);
  revalidatePath('/quan-tri');
  ok(khoa ? 'Đã khoá tài khoản.' : 'Đã mở khoá tài khoản.');
}

export async function datLaiMatKhau(f: FormData) {
  await canVaiTro('quan_tri');
  const mk = chuoi(f, 'matkhau');
  if (mk.length < 8) loi('Mật khẩu mới phải từ 8 ký tự.');
  const { error } = await supabaseAdmin().auth.admin.updateUserById(chuoi(f, 'id'), { password: mk });
  if (error) loi(error.message);
  ok('Đã đặt lại mật khẩu.');
}

export async function ganCanBo(f: FormData) {
  await canVaiTro('quan_tri');
  const sb = await supabaseServer();
  const { error } = await sb.from('du_an').update({ can_bo_phu_trach: chuoi(f, 'can_bo') || null }).eq('id', chuoi(f, 'du_an_id'));
  if (error) loi(error.message);
  revalidatePath('/quan-tri');
  ok('Đã gán cán bộ phụ trách dự án.');
}

export async function capNhatThamSo(f: FormData) {
  await canVaiTro('quan_tri');
  const v = Number(chuoi(f, 'gia_tri').replace(',', '.'));
  if (!Number.isFinite(v)) loi('Giá trị phải là số.');
  const sb = await supabaseServer();
  const { error } = await sb
    .from('tham_so_tinh')
    .update({ gia_tri: v, can_cu: chuoi(f, 'can_cu'), hieu_luc_tu: chuoi(f, 'hieu_luc_tu') || undefined, cap_nhat_luc: new Date().toISOString() })
    .eq('ma', chuoi(f, 'ma'));
  if (error) loi(error.message);
  revalidatePath('/quan-tri');
  ok('Đã cập nhật tham số.');
}
