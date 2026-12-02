import { redirect } from 'next/navigation';
import { supabaseServer } from './supabase/server';

export type VaiTro = 'quan_tri' | 'lanh_dao' | 'can_bo';
export interface HoSo {
  id: string;
  email: string;
  hoTen: string;
  vaiTro: VaiTro;
}

export const TEN_VAI_TRO: Record<VaiTro, string> = {
  quan_tri: 'Quản trị hệ thống',
  lanh_dao: 'Lãnh đạo Ban',
  can_bo: 'Cán bộ GPMB',
};

/** Lấy người dùng hiện tại; null nếu chưa đăng nhập hoặc tài khoản bị khoá. */
export async function layHoSo(): Promise<HoSo | null> {
  const sb = await supabaseServer();
  const { data } = await sb.auth.getUser();
  if (!data.user) return null;
  const { data: p } = await sb.from('profiles').select('ho_ten, vai_tro, khoa').eq('id', data.user.id).maybeSingle();
  if (!p || p.khoa) return null;
  return { id: data.user.id, email: data.user.email ?? '', hoTen: p.ho_ten, vaiTro: p.vai_tro as VaiTro };
}

export async function canDangNhap(): Promise<HoSo> {
  const hs = await layHoSo();
  if (!hs) redirect('/login');
  return hs;
}

export async function canVaiTro(...ds: VaiTro[]): Promise<HoSo> {
  const hs = await canDangNhap();
  if (!ds.includes(hs.vaiTro)) redirect('/');
  return hs;
}
