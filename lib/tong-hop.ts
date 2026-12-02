import { supabaseServer } from './supabase/server';
import { hoaMau, laHoaMau, layThamSo, thongTinHo, thuaDat, type HoDb, type KiemDemDb, type ThuaDb } from './du-lieu';
import { tinhHo } from './engine/tinh-boi-thuong';
import { kiemTraHo, tongHopTheoDot } from './engine/kiem-tra-phuong-an';

/** Biểu tổng hợp phương án theo đợt hộ (FR09) và kiểm tra phương án (FR10). */
export async function tongHopDuAn(duAnId: string) {
  const sb = await supabaseServer();
  const [hoQ, thuaQ, kdQ, ts, ctQ] = await Promise.all([
    sb.from('ho').select('*').eq('du_an_id', duAnId).order('dot').order('ma_ho'),
    sb.from('thua_dat').select('*'),
    sb.from('kiem_dem').select('*'),
    layThamSo(sb),
    sb.from('chi_tra').select('ho_id, so_tien'),
  ]);
  const dsHo = (hoQ.data ?? []) as HoDb[];
  const dong = dsHo.map((h) => {
    const thua = ((thuaQ.data ?? []) as (ThuaDb & { ho_id: string })[]).filter((t) => t.ho_id === h.id);
    const kd = ((kdQ.data ?? []) as (KiemDemDb & { ho_id: string })[]).filter((k) => k.ho_id === h.id);
    const hm = kd.filter(laHoaMau).map(hoaMau);
    const kq = tinhHo(thongTinHo(h), thua.map(thuaDat), hm, h.so_ngay_ban_giao, ts);
    const vd = kiemTraHo(thongTinHo(h), thua.map(thuaDat), hm);
    const daChi = (ctQ.data ?? []).filter((c) => c.ho_id === h.id).reduce((s, c) => s + Number(c.so_tien), 0);
    return { ho: h, tong: kq.tong, vanDe: vd, daChi };
  });
  const theoDot = tongHopTheoDot(dong.map((d) => ({ maHo: d.ho.ma_ho, tenChuHo: d.ho.ten_chu_ho, dot: d.ho.dot, tong: d.tong, soVanDe: d.vanDe.length })));
  return { dong, theoDot };
}

