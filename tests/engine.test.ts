// Kiểm thử bộ tính và theo dõi tiến độ. Mỗi ca ghi mã TC và yêu cầu (FR/NFR) mà nó kiểm tra.
import { describe, expect, it } from 'vitest';
import {
  THAM_SO_MAC_DINH,
  boiThuongDat,
  hoTroChuyenDoiNghe,
  hoTroOnDinhDoiSong,
  soNhanKhau,
  soThangOnDinhDoiSong,
  thuongBanGiao,
  tinhHo,
  tyLeThuHoi,
  type ThongTinHo,
  type ThuaDat,
} from '@/lib/engine/tinh-boi-thuong';
import { BUOC, canhBao, chenhLechNgay, hanChotBuoc, themNgay, tinhTrangBuoc, tyLeHoanThanh, type BuocDaGhi } from '@/lib/engine/tien-do';
import { kiemTraHo, tongHopTheoDot } from '@/lib/engine/kiem-tra-phuong-an';
import { dungBaoCaoTuan } from '@/lib/engine/bao-cao-tuan';

// Hộ mẫu do cán bộ Ban QLDA cung cấp (báo cáo, mục 3.3.2, Bảng 3.5): hộ ông A, tên giả.
const hoA: ThongTinHo = { khauGiao: 3, khauPhatSinh: 4, khauTrung: 0, tongDienTichSoHuu: 1000, phaiDiChuyenChoO: false };
const thuaA: ThuaDat = { loaiDat: 'Đất trồng lúa', datNongNghiep: true, dienTichThuHoi: 100, donGia: 155000 };
const hoaMauA = [{ ten: 'Lúa tẻ', dienTichHoacSoLuong: 100, donGia: 7700 }];

describe('Bộ tính bồi thường, hỗ trợ (NFR01, FR05 - FR08, FR21)', () => {
  it('TC01 ví dụ hộ ông A ra đúng 104.228.000 đ', () => {
    const kq = tinhHo(hoA, [thuaA], hoaMauA);
    expect(kq.tong).toBe(104228000);
  });
  it('TC02 từng khoản của hộ ông A (FR05 - FR08)', () => {
    const kq = tinhHo(hoA, [thuaA], hoaMauA);
    const theo = (ma: string) => kq.cacKhoan.find((k) => k.ma === ma)!.thanhTien;
    expect(theo('BT_DAT')).toBe(15500000);
    expect(theo('HT_CHUYEN_DOI_NGHE')).toBe(77500000);
    expect(theo('HT_ON_DINH_DOI_SONG')).toBe(10458000);
    expect(theo('BT_HOA_MAU')).toBe(770000);
    expect(theo('THUONG_BAN_GIAO')).toBe(0);
  });
  it('TC03 bồi thường đất nhân hệ số K (FR05)', () => {
    expect(boiThuongDat(thuaA, { ...THAM_SO_MAC_DINH, heSoK: 1.2 })).toBe(18600000);
  });
  it('TC04 hỗ trợ chuyển đổi nghề: 5 x giá đất nông nghiệp (FR07), 775.000 đ/m²', () => {
    expect(hoTroChuyenDoiNghe({ ...thuaA, dienTichThuHoi: 1 })).toBe(775000);
  });
  it('TC05 đất không phải nông nghiệp không được hỗ trợ chuyển đổi nghề (FR07)', () => {
    expect(hoTroChuyenDoiNghe({ ...thuaA, datNongNghiep: false })).toBe(0);
  });
  it('TC06 khẩu trùng chỉ tính một lần (FR02, FR08)', () => {
    expect(soNhanKhau({ khauGiao: 3, khauPhatSinh: 4, khauTrung: 2 })).toBe(5);
  });
  it('TC07 số tháng ổn định đời sống theo tỷ lệ thu hồi, không phải di chuyển (FR08)', () => {
    expect(soThangOnDinhDoiSong(0.1, false)).toBe(3);
    expect(soThangOnDinhDoiSong(0.3, false)).toBe(6); // đúng mốc 30% thuộc khoảng 30% - 70%
    expect(soThangOnDinhDoiSong(0.7, false)).toBe(6); // đúng mốc 70% vẫn là khoảng giữa
    expect(soThangOnDinhDoiSong(0.71, false)).toBe(12);
  });
  it('TC08 phải di chuyển chỗ ở thì gấp đôi thời gian (Điều 17)', () => {
    expect(soThangOnDinhDoiSong(0.5, true)).toBe(12);
    expect(soThangOnDinhDoiSong(0.9, true)).toBe(24);
  });
  it('TC09 tỷ lệ thu hồi khi chưa có tổng diện tích bằng 0, không lỗi chia cho 0', () => {
    expect(tyLeThuHoi(100, 0)).toBe(0);
  });
  it('TC10 hỗ trợ gạo dùng tham số, đổi giá gạo thì đổi kết quả (FR24)', () => {
    const kq = hoTroOnDinhDoiSong(hoA, 100, { ...THAM_SO_MAC_DINH, giaGaoKg: 20000 });
    expect(kq.tien).toBe(7 * 3 * 30 * 20000);
  });
  it('TC11 thưởng bàn giao trong 10 ngày: 10.000 đ/m², tối đa 10 triệu (FR21)', () => {
    expect(thuongBanGiao(500, 8)).toBe(5000000);
    expect(thuongBanGiao(5000, 8)).toBe(10000000);
  });
  it('TC12 bàn giao quá 10 ngày hoặc chưa bàn giao không được thưởng (FR21)', () => {
    expect(thuongBanGiao(500, 11)).toBe(0);
    expect(thuongBanGiao(500, null)).toBe(0);
  });
  it('TC13 kết quả liệt kê từng bước tính để cán bộ đối chiếu (tính quan sát được)', () => {
    const kq = tinhHo(hoA, [thuaA], hoaMauA);
    expect(kq.cacKhoan.every((k) => k.phepTinh.length > 0)).toBe(true);
  });
  it('TC14 hộ có hai thửa: cộng đủ cả hai (FR03, FR05)', () => {
    const kq = tinhHo(hoA, [thuaA, { ...thuaA, dienTichThuHoi: 50, donGia: 100000 }], []);
    expect(kq.cacKhoan.find((k) => k.ma === 'BT_DAT')!.thanhTien).toBe(15500000 + 5000000);
  });
});

describe('Theo dõi 15 bước (FR11 - FR14)', () => {
  const ghi = (so: number, trangThai: BuocDaGhi['trangThai'], bd: string | null = null, ht: string | null = null): BuocDaGhi => ({ so, trangThai, ngayBatDau: bd, ngayHoanThanh: ht });
  it('TC15 có đủ 15 bước theo Quyết định 105/2026', () => {
    expect(BUOC.length).toBe(15);
    expect(BUOC.map((b) => b.so)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
  });
  it('TC16 thời hạn luật định: niêm yết 10 ngày, lấy ý kiến 30, thẩm định 30 (FR13)', () => {
    expect(BUOC[5].hanNgay).toBe(10);
    expect(BUOC[6].hanNgay).toBe(30);
    expect(BUOC[7].hanNgay).toBe(30);
  });
  it('TC17 hạn chót = ngày bắt đầu + thời hạn (FR13)', () => {
    expect(hanChotBuoc(BUOC[5], '2026-12-01')).toBe('2026-12-11');
    expect(hanChotBuoc(BUOC[0], '2026-12-01')).toBeNull();
  });
  it('TC18 cộng ngày qua cuối tháng, cuối năm', () => {
    expect(themNgay('2026-12-25', 10)).toBe('2027-01-04');
    expect(chenhLechNgay('2026-12-01', '2026-12-11')).toBe(10);
  });
  it('TC19 bước quá hạn hiển thị trễ hạn, bước đã xong thì không (FR13)', () => {
    expect(tinhTrangBuoc(ghi(6, 'dang_lam', '2026-11-01'), BUOC[5], '2026-11-20').trangThai).toBe('tre_han');
    expect(tinhTrangBuoc(ghi(6, 'da_xong', '2026-11-01', '2026-11-09'), BUOC[5], '2026-11-20').trangThai).toBe('da_xong');
  });
  it('TC20 đúng hạn chót chưa tính là trễ (biên)', () => {
    expect(tinhTrangBuoc(ghi(6, 'dang_lam', '2026-11-01'), BUOC[5], '2026-11-11').trangThai).toBe('dang_lam');
    expect(tinhTrangBuoc(ghi(6, 'dang_lam', '2026-11-01'), BUOC[5], '2026-11-12').trangThai).toBe('tre_han');
  });
  it('TC21 cảnh báo sắp đến hạn khi còn không quá 3 ngày (FR13)', () => {
    const cb = canhBao([ghi(6, 'dang_lam', '2026-11-01')], [], '2026-11-09');
    expect(cb.some((c) => c.loai === 'sap_den_han' && c.buoc === 6)).toBe(true);
  });
  it('TC22 cảnh báo nhảy bước: làm bước 6 khi bước 5 chưa xong (FR14)', () => {
    const cb = canhBao([ghi(5, 'dang_lam', '2026-10-01'), ghi(6, 'dang_lam', '2026-10-20')], [], '2026-10-21');
    expect(cb.some((c) => c.loai === 'nhay_buoc' && c.buoc === 5)).toBe(true);
  });
  it('TC23 cảnh báo thiếu biên bản họp ở bước 2 đã xong (FR14, PV-01 c3)', () => {
    const cb = canhBao([ghi(2, 'da_xong', '2026-10-01', '2026-10-05')], [], '2026-10-06');
    expect(cb.some((c) => c.loai === 'thieu_giay_to' && c.noiDung.includes('Biên bản họp'))).toBe(true);
  });
  it('TC24 có đủ giấy tờ thì không cảnh báo thiếu (FR14)', () => {
    const cb = canhBao([ghi(2, 'da_xong', '2026-10-01', '2026-10-05')], [{ buoc: 2, loai: 'Biên bản họp' }], '2026-10-06');
    expect(cb.some((c) => c.loai === 'thieu_giay_to')).toBe(false);
  });
  it('TC25 bước 14, 15 tuỳ chọn không bị coi là nhảy bước hay thiếu bước', () => {
    const cb = canhBao([ghi(1, 'da_xong', '2026-10-01', '2026-10-02'), ghi(15, 'dang_lam', '2026-10-03')], [{ buoc: 1, loai: 'Kế hoạch thu hồi đất' }], '2026-10-04');
    expect(cb.some((c) => c.loai === 'nhay_buoc')).toBe(false);
  });
  it('TC26 vượt mốc tổng thời hạn do Ban đặt (FR13)', () => {
    const cb = canhBao([ghi(1, 'da_xong', '2026-09-01', '2026-09-02')], [{ buoc: 1, loai: 'Kế hoạch thu hồi đất' }], '2026-12-01', { ngayBatDau: '2026-09-01', tongNgay: 60 });
    expect(cb.some((c) => c.loai === 'vuot_moc_tong')).toBe(true);
  });
  it('TC27 tỷ lệ hoàn thành tính trên 13 bước bắt buộc (FR11)', () => {
    expect(tyLeHoanThanh([])).toBe(0);
    const xong = BUOC.filter((b) => b.so <= 13).map((b) => ghi(b.so, 'da_xong', '2026-01-01', '2026-01-02'));
    expect(tyLeHoanThanh(xong)).toBe(1);
  });
});

describe('Kiểm tra phương án và tổng hợp (FR09, FR10)', () => {
  it('TC28 hộ hợp lệ không có vấn đề (FR10)', () => {
    expect(kiemTraHo(hoA, [thuaA], hoaMauA)).toEqual([]);
  });
  it('TC29 phát hiện hộ chưa có thửa đất (FR10)', () => {
    expect(kiemTraHo(hoA, [], []).some((v) => v.muc === 'loi')).toBe(true);
  });
  it('TC30 phát hiện diện tích thu hồi lớn hơn diện tích sở hữu (FR10)', () => {
    const v = kiemTraHo({ ...hoA, tongDienTichSoHuu: 50 }, [thuaA], []);
    expect(v.some((x) => x.noiDung.includes('lớn hơn tổng diện tích'))).toBe(true);
  });
  it('TC31 cảnh báo thiếu tổng diện tích sở hữu và thiếu nhân khẩu (FR10)', () => {
    const v = kiemTraHo({ ...hoA, tongDienTichSoHuu: 0, khauGiao: 0, khauPhatSinh: 0 }, [thuaA], []);
    expect(v.filter((x) => x.muc === 'canh_bao').length).toBe(2);
  });
  it('TC32 phát hiện đơn giá đất bằng 0 (FR10)', () => {
    expect(kiemTraHo(hoA, [{ ...thuaA, donGia: 0 }], []).some((v) => v.noiDung.includes('đơn giá'))).toBe(true);
  });
  it('TC33 tổng hợp theo đợt cộng đúng số hộ và tiền (FR09)', () => {
    const r = tongHopTheoDot([
      { maHo: 'H1', tenChuHo: 'A', dot: 1, tong: 100, soVanDe: 0 },
      { maHo: 'H2', tenChuHo: 'B', dot: 1, tong: 50, soVanDe: 0 },
      { maHo: 'H3', tenChuHo: 'C', dot: 2, tong: 70, soVanDe: 1 },
    ]);
    expect(r).toEqual([{ dot: 1, soHo: 2, tong: 150 }, { dot: 2, soHo: 1, tong: 70 }]);
  });
});

describe('Báo cáo tuần (FR19)', () => {
  it('TC34 báo cáo gạch đầu dòng theo từng dự án, chỉ phần GPMB', () => {
    const bc = dungBaoCaoTuan(
      [{ ten: 'Dự án A', soHo: 120, tyLeHoanThanh: 0.5, buocXongTrongKy: [{ so: 6, ten: 'Niêm yết công khai phương án', ngay: '2026-12-01' }], buocDangLam: [{ so: 7, ten: 'Lấy ý kiến về phương án' }], canhBao: [] }],
      '2026-11-30',
      '2026-12-06',
    );
    expect(bc.phan).toHaveLength(1);
    expect(bc.phan[0].muc[0].ten).toBe('Dự án A');
    expect(bc.phan[0].muc[0].dong).toContain('Đã hoàn thành bước 6 (Niêm yết công khai phương án) ngày 01/12/2026.');
    expect(bc.khoang).toBe('Từ ngày 30/11/2026 đến ngày 06/12/2026');
  });
});
