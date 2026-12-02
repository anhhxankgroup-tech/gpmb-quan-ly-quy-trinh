// Bộ tính bồi thường, hỗ trợ (thuần mã, không gọi mạng, không đọc CSDL).
// Công thức theo Quyết định 40/2026/QĐ-UBND của UBND TP Hà Nội (Điều 16, 17, 20) và cách tính Ban QLDA xã Phúc Lộc đang dùng
// (xem báo cáo, mục 3.3.2). Mọi con số nằm ở ThamSoTinh để đổi được khi văn bản thay đổi, KHÔNG ghi cứng trong hàm tính.

export interface ThamSoTinh {
  /** Hệ số điều chỉnh giá đất K (Quyết định 19/2026/QĐ-UBND: hiện K = 1). */
  heSoK: number;
  /** Hỗ trợ đào tạo, chuyển đổi nghề = bấy nhiêu lần giá đất nông nghiệp (Điều 16 khoản 1: 5 lần). */
  heSoChuyenDoiNghe: number;
  /** Giá gạo (đ/kg) do Sở Nông nghiệp và Môi trường công bố (Thông báo 2461/TB-SNNMT: 16.600). */
  giaGaoKg: number;
  /** Số kg gạo mỗi nhân khẩu mỗi tháng (Điều 17 khoản 1 điểm c: 30 kg). */
  kgGaoMoiThang: number;
  /** Mốc tỷ lệ thu hồi thấp (30%) và cao (70%) của Điều 17. */
  mocDuoi: number;
  mocTren: number;
  /** Thưởng bàn giao mặt bằng hộ nông nghiệp (Điều 20 khoản 1): 10.000 đ/m², tối đa 10.000.000 đ/người. */
  thuongBanGiaoMoiM2: number;
  thuongBanGiaoToiDa: number;
  /** Số ngày bàn giao tối đa để được thưởng (10 ngày kể từ ngày có quyết định thu hồi đất). */
  thuongBanGiaoSoNgay: number;
}

export const THAM_SO_MAC_DINH: ThamSoTinh = {
  heSoK: 1,
  heSoChuyenDoiNghe: 5,
  giaGaoKg: 16600,
  kgGaoMoiThang: 30,
  mocDuoi: 0.3,
  mocTren: 0.7,
  thuongBanGiaoMoiM2: 10000,
  thuongBanGiaoToiDa: 10000000,
  thuongBanGiaoSoNgay: 10,
};

export interface ThuaDat {
  loaiDat: string;
  datNongNghiep: boolean;
  dienTichThuHoi: number; // m²
  donGia: number; // đ/m² theo bảng giá đất
}

export interface ThongTinHo {
  khauGiao: number;
  khauPhatSinh: number;
  /** Số người có mặt ở cả hai loại khẩu (chỉ tính một lần). */
  khauTrung: number;
  /** Tổng diện tích đất nông nghiệp hộ sở hữu trên địa bàn (m²), để tính tỷ lệ thu hồi. */
  tongDienTichSoHuu: number;
  /** Hộ có phải di chuyển chỗ ở hay không (ảnh hưởng số tháng hỗ trợ ổn định đời sống). */
  phaiDiChuyenChoO: boolean;
}

export interface HoaMau {
  ten: string;
  dienTichHoacSoLuong: number;
  donGia: number;
}

export interface Khoan {
  ma: string;
  ten: string;
  phepTinh: string;
  thanhTien: number;
}

export interface KetQuaHo {
  cacKhoan: Khoan[];
  tong: number;
}

const lam = (x: number) => Math.round(x);
const dinhDang = (n: number) => new Intl.NumberFormat('vi-VN').format(n);

export function soNhanKhau(ho: Pick<ThongTinHo, 'khauGiao' | 'khauPhatSinh' | 'khauTrung'>): number {
  return Math.max(0, ho.khauGiao + ho.khauPhatSinh - ho.khauTrung);
}

export function tongDienTichThuHoi(thua: ThuaDat[]): number {
  return thua.reduce((s, t) => s + t.dienTichThuHoi, 0);
}

export function tyLeThuHoi(tongThuHoi: number, tongSoHuu: number): number {
  if (tongSoHuu <= 0) return 0;
  return tongThuHoi / tongSoHuu;
}

/**
 * Số tháng hỗ trợ ổn định đời sống (Điều 17 Quyết định 40/2026).
 * Dưới 30%: tối đa 3 tháng. Từ 30% đến 70%: 6 tháng (12 nếu phải di chuyển chỗ ở). Trên 70%: 12 tháng (24 nếu phải di chuyển).
 */
export function soThangOnDinhDoiSong(tyLe: number, phaiDiChuyen: boolean, ts: ThamSoTinh = THAM_SO_MAC_DINH): number {
  if (tyLe < ts.mocDuoi) return 3;
  if (tyLe <= ts.mocTren) return phaiDiChuyen ? 12 : 6;
  return phaiDiChuyen ? 24 : 12;
}

/** Bồi thường về đất = đơn giá x hệ số K x diện tích thu hồi. */
export function boiThuongDat(t: ThuaDat, ts: ThamSoTinh = THAM_SO_MAC_DINH): number {
  return lam(t.dienTichThuHoi * t.donGia * ts.heSoK);
}

/** Hỗ trợ chuyển đổi nghề = hệ số (5) x giá đất nông nghiệp x diện tích thu hồi (Điều 16). Chỉ áp cho đất nông nghiệp. */
export function hoTroChuyenDoiNghe(t: ThuaDat, ts: ThamSoTinh = THAM_SO_MAC_DINH): number {
  if (!t.datNongNghiep) return 0;
  return lam(t.dienTichThuHoi * t.donGia * ts.heSoChuyenDoiNghe);
}

/** Hỗ trợ ổn định đời sống (gạo) = số nhân khẩu x số tháng x kg/tháng x giá gạo. */
export function hoTroOnDinhDoiSong(ho: ThongTinHo, tongThuHoi: number, ts: ThamSoTinh = THAM_SO_MAC_DINH): { thang: number; tien: number } {
  const thang = soThangOnDinhDoiSong(tyLeThuHoi(tongThuHoi, ho.tongDienTichSoHuu), ho.phaiDiChuyenChoO, ts);
  return { thang, tien: lam(soNhanKhau(ho) * thang * ts.kgGaoMoiThang * ts.giaGaoKg) };
}

export function boiThuongHoaMau(ds: HoaMau[]): number {
  return lam(ds.reduce((s, h) => s + h.dienTichHoacSoLuong * h.donGia, 0));
}

/** Thưởng bàn giao mặt bằng đúng hạn cho hộ sử dụng đất nông nghiệp (Điều 20 khoản 1). */
export function thuongBanGiao(tongDienTichNongNghiep: number, soNgayBanGiao: number | null, ts: ThamSoTinh = THAM_SO_MAC_DINH): number {
  if (soNgayBanGiao === null || soNgayBanGiao > ts.thuongBanGiaoSoNgay || soNgayBanGiao < 0) return 0;
  return lam(Math.min(tongDienTichNongNghiep * ts.thuongBanGiaoMoiM2, ts.thuongBanGiaoToiDa));
}

/** Tính toàn bộ các khoản của một hộ và liệt kê từng bước tính để cán bộ đối chiếu (yêu cầu NFR01, tính quan sát được). */
export function tinhHo(
  ho: ThongTinHo,
  thua: ThuaDat[],
  hoaMau: HoaMau[],
  soNgayBanGiao: number | null = null,
  ts: ThamSoTinh = THAM_SO_MAC_DINH,
): KetQuaHo {
  const cacKhoan: Khoan[] = [];
  const tongTH = tongDienTichThuHoi(thua);

  const tienDat = thua.reduce((s, t) => s + boiThuongDat(t, ts), 0);
  cacKhoan.push({
    ma: 'BT_DAT',
    ten: 'Bồi thường về đất',
    phepTinh: thua.map((t) => `${dinhDang(t.dienTichThuHoi)} m² x ${dinhDang(t.donGia)} đ x K ${ts.heSoK}`).join(' + ') || '0',
    thanhTien: tienDat,
  });

  const tienChuyenNghe = thua.reduce((s, t) => s + hoTroChuyenDoiNghe(t, ts), 0);
  cacKhoan.push({
    ma: 'HT_CHUYEN_DOI_NGHE',
    ten: 'Hỗ trợ đào tạo, chuyển đổi nghề',
    phepTinh: thua
      .filter((t) => t.datNongNghiep)
      .map((t) => `${dinhDang(t.dienTichThuHoi)} m² x ${ts.heSoChuyenDoiNghe} x ${dinhDang(t.donGia)} đ`)
      .join(' + ') || '0',
    thanhTien: tienChuyenNghe,
  });

  const gao = hoTroOnDinhDoiSong(ho, tongTH, ts);
  cacKhoan.push({
    ma: 'HT_ON_DINH_DOI_SONG',
    ten: 'Hỗ trợ ổn định đời sống (gạo)',
    phepTinh: `${soNhanKhau(ho)} nhân khẩu x ${gao.thang} tháng x ${ts.kgGaoMoiThang} kg x ${dinhDang(ts.giaGaoKg)} đ`,
    thanhTien: gao.tien,
  });

  cacKhoan.push({
    ma: 'BT_HOA_MAU',
    ten: 'Bồi thường hoa màu, cây trồng',
    phepTinh: hoaMau.map((h) => `${h.ten}: ${dinhDang(h.dienTichHoacSoLuong)} x ${dinhDang(h.donGia)} đ`).join(' + ') || '0',
    thanhTien: boiThuongHoaMau(hoaMau),
  });

  const dtNN = thua.filter((t) => t.datNongNghiep).reduce((s, t) => s + t.dienTichThuHoi, 0);
  const thuong = thuongBanGiao(dtNN, soNgayBanGiao, ts);
  cacKhoan.push({
    ma: 'THUONG_BAN_GIAO',
    ten: 'Thưởng tiến độ bàn giao mặt bằng',
    phepTinh: soNgayBanGiao === null ? 'Chưa bàn giao' : `Bàn giao sau ${soNgayBanGiao} ngày; ${dinhDang(dtNN)} m² x ${dinhDang(ts.thuongBanGiaoMoiM2)} đ (tối đa ${dinhDang(ts.thuongBanGiaoToiDa)} đ)`,
    thanhTien: thuong,
  });

  return { cacKhoan, tong: cacKhoan.reduce((s, k) => s + k.thanhTien, 0) };
}
