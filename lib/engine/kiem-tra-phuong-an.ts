// Kiểm tra phương án trước khi trình (FR10): đối chiếu số liệu đầu vào của từng hộ, báo hộ nào thiếu dữ liệu hoặc vô lý.
import { type HoaMau, type ThongTinHo, type ThuaDat, soNhanKhau, tongDienTichThuHoi } from './tinh-boi-thuong';

export interface VanDe {
  muc: 'loi' | 'canh_bao';
  noiDung: string;
}

export function kiemTraHo(ho: ThongTinHo, thua: ThuaDat[], hoaMau: HoaMau[]): VanDe[] {
  const v: VanDe[] = [];
  if (thua.length === 0) v.push({ muc: 'loi', noiDung: 'Chưa có thửa đất thu hồi nào' });
  thua.forEach((t, i) => {
    if (t.dienTichThuHoi <= 0) v.push({ muc: 'loi', noiDung: `Thửa ${i + 1}: diện tích thu hồi phải lớn hơn 0` });
    if (t.donGia <= 0) v.push({ muc: 'loi', noiDung: `Thửa ${i + 1}: chưa có đơn giá đất` });
  });
  const tongTH = tongDienTichThuHoi(thua);
  if (ho.tongDienTichSoHuu <= 0) {
    v.push({ muc: 'canh_bao', noiDung: 'Chưa có tổng diện tích hộ sở hữu: không tính được tỷ lệ thu hồi, mặc định 3 tháng hỗ trợ ổn định đời sống' });
  } else if (tongTH > ho.tongDienTichSoHuu) {
    v.push({ muc: 'loi', noiDung: `Diện tích thu hồi (${tongTH} m²) lớn hơn tổng diện tích hộ sở hữu (${ho.tongDienTichSoHuu} m²)` });
  }
  if (soNhanKhau(ho) === 0) v.push({ muc: 'canh_bao', noiDung: 'Hộ không có nhân khẩu: khoản hỗ trợ ổn định đời sống bằng 0' });
  if (ho.khauTrung > Math.min(ho.khauGiao, ho.khauPhatSinh)) {
    v.push({ muc: 'loi', noiDung: 'Số khẩu trùng lớn hơn số khẩu của một trong hai loại' });
  }
  hoaMau.forEach((h) => {
    if (h.dienTichHoacSoLuong <= 0 || h.donGia <= 0) v.push({ muc: 'loi', noiDung: `Hoa màu "${h.ten}": số lượng và đơn giá phải lớn hơn 0` });
  });
  return v;
}

export interface TongHopHo {
  maHo: string;
  tenChuHo: string;
  dot: number;
  tong: number;
  soVanDe: number;
}

/** Biểu tổng hợp theo đợt (FR09): cộng theo từng đợt hộ. */
export function tongHopTheoDot(ds: TongHopHo[]): { dot: number; soHo: number; tong: number }[] {
  const m = new Map<number, { soHo: number; tong: number }>();
  for (const h of ds) {
    const c = m.get(h.dot) ?? { soHo: 0, tong: 0 };
    c.soHo += 1;
    c.tong += h.tong;
    m.set(h.dot, c);
  }
  return [...m.entries()].sort((a, b) => a[0] - b[0]).map(([dot, c]) => ({ dot, ...c }));
}
