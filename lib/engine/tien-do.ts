// Theo dõi 15 bước bồi thường, hỗ trợ, tái định cư theo Quyết định 105/2026/QĐ-UBND (Phần I, Mục IV).
// Thuần mã: nhận dữ liệu, trả kết quả; không đọc CSDL.

export interface DinhNghiaBuoc {
  so: number;
  ten: string;
  /** Thời hạn tối đa (ngày) theo quyết định, null nếu văn bản không quy định số ngày cho bước này (bước 4: vận động 15 ngày chỉ khi hộ không phối hợp). */
  hanNgay: number | null;
  /** Giấy tờ cần có khi bước đã hoàn thành (dùng cho kiểm tra thiếu biên bản). */
  giayTo: string[];
}

export const BUOC: DinhNghiaBuoc[] = [
  { so: 1, ten: 'Xây dựng kế hoạch thu hồi đất', hanNgay: null, giayTo: ['Kế hoạch thu hồi đất'] },
  { so: 2, ten: 'Tổ chức họp với người có đất trong khu vực thu hồi', hanNgay: null, giayTo: ['Biên bản họp'] },
  { so: 3, ten: 'Thông báo thu hồi đất và gửi thông báo thu hồi đất', hanNgay: null, giayTo: ['Thông báo thu hồi đất'] },
  { so: 4, ten: 'Điều tra, khảo sát, đo đạc, kiểm đếm', hanNgay: null, giayTo: ['Biên bản kiểm đếm'] },
  { so: 5, ten: 'Lập phương án bồi thường, hỗ trợ, tái định cư', hanNgay: null, giayTo: ['Dự thảo phương án'] },
  { so: 6, ten: 'Niêm yết công khai phương án', hanNgay: 10, giayTo: ['Biên bản kết thúc niêm yết'] },
  { so: 7, ten: 'Lấy ý kiến về phương án', hanNgay: 30, giayTo: ['Biên bản lấy ý kiến'] },
  { so: 8, ten: 'Thẩm định phương án', hanNgay: 30, giayTo: ['Báo cáo thẩm định'] },
  { so: 9, ten: 'Quyết định phê duyệt phương án', hanNgay: null, giayTo: ['Quyết định phê duyệt phương án'] },
  { so: 10, ten: 'Phổ biến, niêm yết công khai quyết định phê duyệt', hanNgay: null, giayTo: ['Biên bản niêm yết quyết định'] },
  { so: 11, ten: 'Gửi phương án bồi thường, hỗ trợ, tái định cư', hanNgay: null, giayTo: ['Giấy xác nhận đã nhận phương án'] },
  { so: 12, ten: 'Thực hiện bồi thường, hỗ trợ, bố trí tái định cư', hanNgay: null, giayTo: ['Chứng từ chi trả'] },
  { so: 13, ten: 'Ban hành quyết định thu hồi đất', hanNgay: null, giayTo: ['Quyết định thu hồi đất'] },
  { so: 14, ten: 'Hộ không đồng ý, không phối hợp thực hiện phương án', hanNgay: 10, giayTo: ['Văn bản vận động'] },
  { so: 15, ten: 'Hộ không bàn giao đất', hanNgay: 10, giayTo: ['Văn bản vận động', 'Quyết định cưỡng chế'] },
];

/** Bước 14 và 15 chỉ xảy ra với hộ không đồng ý hoặc không bàn giao: không bắt buộc, không tính vào kiểm tra thiếu bước. */
export const BUOC_TUY_CHON = new Set([14, 15]);

export type TrangThaiGoc = 'chua_lam' | 'dang_lam' | 'da_xong';
export type TrangThaiHienThi = TrangThaiGoc | 'tre_han';

export interface BuocDaGhi {
  so: number;
  trangThai: TrangThaiGoc;
  ngayBatDau: string | null; // yyyy-mm-dd
  ngayHoanThanh: string | null;
}

const MS_NGAY = 86400000;
const doiNgay = (s: string) => new Date(s + 'T00:00:00Z').getTime();

export function themNgay(ngay: string, soNgay: number): string {
  return new Date(doiNgay(ngay) + soNgay * MS_NGAY).toISOString().slice(0, 10);
}

export function chenhLechNgay(tu: string, den: string): number {
  return Math.round((doiNgay(den) - doiNgay(tu)) / MS_NGAY);
}

/** Hạn chót của một bước = ngày bắt đầu bước + thời hạn luật định (null nếu bước không có thời hạn hoặc chưa bắt đầu). */
export function hanChotBuoc(dn: DinhNghiaBuoc, ngayBatDau: string | null): string | null {
  if (!ngayBatDau || dn.hanNgay === null) return null;
  return themNgay(ngayBatDau, dn.hanNgay);
}

export interface TinhTrangBuoc {
  so: number;
  ten: string;
  trangThai: TrangThaiHienThi;
  hanChot: string | null;
  /** Số ngày còn lại (âm là đã trễ); null nếu không có hạn hoặc đã xong. */
  conLaiNgay: number | null;
}

export function tinhTrangBuoc(ghi: BuocDaGhi | undefined, dn: DinhNghiaBuoc, homNay: string): TinhTrangBuoc {
  const tt: TrangThaiGoc = ghi?.trangThai ?? 'chua_lam';
  const han = hanChotBuoc(dn, ghi?.ngayBatDau ?? null);
  if (tt === 'da_xong') {
    return { so: dn.so, ten: dn.ten, trangThai: 'da_xong', hanChot: han, conLaiNgay: null };
  }
  if (han) {
    const con = chenhLechNgay(homNay, han);
    return { so: dn.so, ten: dn.ten, trangThai: con < 0 ? 'tre_han' : tt, hanChot: han, conLaiNgay: con };
  }
  return { so: dn.so, ten: dn.ten, trangThai: tt, hanChot: null, conLaiNgay: null };
}

export function tinhTrangCacBuoc(ghi: BuocDaGhi[], homNay: string): TinhTrangBuoc[] {
  return BUOC.map((dn) => tinhTrangBuoc(ghi.find((g) => g.so === dn.so), dn, homNay));
}

export interface CanhBao {
  loai: 'tre_han' | 'sap_den_han' | 'nhay_buoc' | 'thieu_giay_to' | 'vuot_moc_tong';
  buoc: number | null;
  noiDung: string;
}

export interface GiayToDaCo {
  buoc: number;
  loai: string;
}

/**
 * Cảnh báo cho một hộ hoặc một dự án (FR13, FR14):
 * trễ hạn, sắp đến hạn (còn không quá 3 ngày), làm bước sau khi bước trước chưa xong, bước đã xong nhưng thiếu giấy tờ,
 * và vượt mốc tổng thời hạn do Ban đặt (nếu có).
 */
export function canhBao(
  ghi: BuocDaGhi[],
  giayTo: GiayToDaCo[],
  homNay: string,
  moc?: { ngayBatDau: string; tongNgay: number } | null,
): CanhBao[] {
  const ra: CanhBao[] = [];
  const tinhTrang = tinhTrangCacBuoc(ghi, homNay);

  for (const t of tinhTrang) {
    if (t.trangThai === 'tre_han') {
      ra.push({ loai: 'tre_han', buoc: t.so, noiDung: `Bước ${t.so} (${t.ten}) trễ hạn ${Math.abs(t.conLaiNgay ?? 0)} ngày` });
    } else if (t.conLaiNgay !== null && t.conLaiNgay <= 3) {
      ra.push({ loai: 'sap_den_han', buoc: t.so, noiDung: `Bước ${t.so} (${t.ten}) còn ${t.conLaiNgay} ngày` });
    }
  }

  // Nhảy bước: có bước đã làm hoặc xong trong khi một bước bắt buộc phía trước chưa xong
  const batBuoc = BUOC.filter((b) => !BUOC_TUY_CHON.has(b.so));
  const xong = new Set(ghi.filter((g) => g.trangThai === 'da_xong').map((g) => g.so));
  const daLam = ghi.filter((g) => g.trangThai !== 'chua_lam').map((g) => g.so);
  const lonNhatDaLam = daLam.length ? Math.max(...daLam.filter((s) => !BUOC_TUY_CHON.has(s)), 0) : 0;
  for (const b of batBuoc) {
    if (b.so < lonNhatDaLam && !xong.has(b.so)) {
      ra.push({ loai: 'nhay_buoc', buoc: b.so, noiDung: `Đã làm sang bước ${lonNhatDaLam} nhưng bước ${b.so} (${b.ten}) chưa hoàn thành` });
    }
  }

  // Thiếu giấy tờ ở bước đã hoàn thành
  for (const g of ghi.filter((x) => x.trangThai === 'da_xong')) {
    const dn = BUOC.find((b) => b.so === g.so);
    if (!dn) continue;
    for (const can of dn.giayTo) {
      if (!giayTo.some((c) => c.buoc === g.so && c.loai === can)) {
        ra.push({ loai: 'thieu_giay_to', buoc: g.so, noiDung: `Bước ${g.so} đã xong nhưng thiếu: ${can}` });
      }
    }
  }

  if (moc) {
    const han = themNgay(moc.ngayBatDau, moc.tongNgay);
    const chuaXong = BUOC.filter((b) => !BUOC_TUY_CHON.has(b.so) && !xong.has(b.so));
    if (chuaXong.length && chenhLechNgay(homNay, han) < 0) {
      ra.push({ loai: 'vuot_moc_tong', buoc: null, noiDung: `Quá mốc tổng thời hạn ${moc.tongNgay} ngày (hạn ${han}), còn ${chuaXong.length} bước chưa xong` });
    }
  }
  return ra;
}

/** Tỷ lệ hoàn thành = số bước bắt buộc đã xong / tổng số bước bắt buộc. */
export function tyLeHoanThanh(ghi: BuocDaGhi[]): number {
  const batBuoc = BUOC.filter((b) => !BUOC_TUY_CHON.has(b.so));
  const xong = batBuoc.filter((b) => ghi.some((g) => g.so === b.so && g.trangThai === 'da_xong')).length;
  return xong / batBuoc.length;
}
