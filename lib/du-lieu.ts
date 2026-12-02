// Nạp dữ liệu từ CSDL và đổi sang kiểu của bộ tính (lib/engine).
import type { SupabaseClient } from '@supabase/supabase-js';
import { THAM_SO_MAC_DINH, type HoaMau, type ThamSoTinh, type ThongTinHo, type ThuaDat } from './engine/tinh-boi-thuong';
import type { BuocDaGhi, GiayToDaCo } from './engine/tien-do';

export const homNay = () => new Date().toISOString().slice(0, 10);

export async function layThamSo(sb: SupabaseClient): Promise<ThamSoTinh> {
  const { data } = await sb.from('tham_so_tinh').select('ma, gia_tri');
  const m = new Map((data ?? []).map((r) => [r.ma as string, Number(r.gia_tri)]));
  const g = (ma: string, mac: number) => m.get(ma) ?? mac;
  const d = THAM_SO_MAC_DINH;
  return {
    heSoK: g('he_so_k', d.heSoK),
    heSoChuyenDoiNghe: g('he_so_chuyen_doi_nghe', d.heSoChuyenDoiNghe),
    giaGaoKg: g('gia_gao_kg', d.giaGaoKg),
    kgGaoMoiThang: g('kg_gao_moi_thang', d.kgGaoMoiThang),
    mocDuoi: g('moc_duoi', d.mocDuoi),
    mocTren: g('moc_tren', d.mocTren),
    thuongBanGiaoMoiM2: g('thuong_ban_giao_m2', d.thuongBanGiaoMoiM2),
    thuongBanGiaoToiDa: g('thuong_ban_giao_toi_da', d.thuongBanGiaoToiDa),
    thuongBanGiaoSoNgay: g('thuong_ban_giao_so_ngay', d.thuongBanGiaoSoNgay),
  };
}

export interface HoDb {
  id: string;
  du_an_id: string;
  ma_ho: string;
  ten_chu_ho: string;
  dia_chi: string;
  khau_giao: number;
  khau_phat_sinh: number;
  khau_trung: number;
  tong_dien_tich_so_huu: number;
  phai_di_chuyen_cho_o: boolean;
  dot: number;
  so_ngay_ban_giao: number | null;
}

export const thongTinHo = (h: HoDb): ThongTinHo => ({
  khauGiao: h.khau_giao,
  khauPhatSinh: h.khau_phat_sinh,
  khauTrung: h.khau_trung,
  tongDienTichSoHuu: Number(h.tong_dien_tich_so_huu),
  phaiDiChuyenChoO: h.phai_di_chuyen_cho_o,
});

export interface ThuaDb {
  id: string;
  so_to: string;
  so_thua: string;
  xu_dong: string;
  loai_dat: string;
  dat_nong_nghiep: boolean;
  dien_tich_thu_hoi: number;
  don_gia: number;
}
export const thuaDat = (t: ThuaDb): ThuaDat => ({
  loaiDat: t.loai_dat,
  datNongNghiep: t.dat_nong_nghiep,
  dienTichThuHoi: Number(t.dien_tich_thu_hoi),
  donGia: Number(t.don_gia),
});

export interface KiemDemDb {
  id: string;
  loai: string;
  ten: string;
  don_vi: string;
  so_luong: number;
  don_gia: number;
  ghi_chu: string;
}
/** Chỉ hoa màu và cây trồng mới vào khoản bồi thường hoa màu; vật kiến trúc ghi nhận để tính theo đơn giá xây dựng riêng. */
export const hoaMau = (k: KiemDemDb): HoaMau => ({ ten: k.ten, dienTichHoacSoLuong: Number(k.so_luong), donGia: Number(k.don_gia) });
export const laHoaMau = (k: KiemDemDb) => k.loai === 'hoa_mau' || k.loai === 'cay';

export const buocDaGhi = (r: { so_buoc: number; trang_thai: string; ngay_bat_dau: string | null; ngay_hoan_thanh: string | null }): BuocDaGhi => ({
  so: r.so_buoc,
  trangThai: r.trang_thai as BuocDaGhi['trangThai'],
  ngayBatDau: r.ngay_bat_dau,
  ngayHoanThanh: r.ngay_hoan_thanh,
});

export const giayToDaCo = (r: { so_buoc: number; loai: string }): GiayToDaCo => ({ buoc: r.so_buoc, loai: r.loai });

export const tien = (n: number) => new Intl.NumberFormat('vi-VN').format(Math.round(n)) + ' đ';
export const ngayVN = (s: string | null) => (s ? s.split('-').reverse().join('/') : '');
