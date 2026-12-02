// Dựng nội dung báo cáo tiến độ tuần gửi UBND xã (FR19): chỉ phần GPMB, mỗi dự án một mục, tiến độ gạch đầu dòng.
export interface DuAnBaoCao {
  ten: string;
  soHo: number;
  tyLeHoanThanh: number; // 0..1
  buocXongTrongKy: { so: number; ten: string; ngay: string }[];
  buocDangLam: { so: number; ten: string }[];
  canhBao: string[];
}

export interface BaoCaoTuan {
  tieuDe: string;
  khoang: string;
  phan: { ten: string; muc: { ten: string; dong: string[] }[] }[];
}

const ngayVN = (s: string) => s.split('-').reverse().join('/');

export function dungBaoCaoTuan(ds: DuAnBaoCao[], tuNgay: string, denNgay: string): BaoCaoTuan {
  const muc = ds.map((d) => {
    const dong: string[] = [];
    dong.push(`Tổng số hộ: ${d.soHo}; tiến độ ${Math.round(d.tyLeHoanThanh * 100)}% các bước bắt buộc.`);
    if (d.buocXongTrongKy.length) {
      d.buocXongTrongKy.forEach((b) => dong.push(`Đã hoàn thành bước ${b.so} (${b.ten}) ngày ${ngayVN(b.ngay)}.`));
    } else {
      dong.push('Trong tuần chưa hoàn thành thêm bước nào.');
    }
    d.buocDangLam.forEach((b) => dong.push(`Đang thực hiện bước ${b.so} (${b.ten}).`));
    d.canhBao.forEach((c) => dong.push(`Cần lưu ý: ${c}.`));
    return { ten: d.ten, dong };
  });
  return {
    tieuDe: 'BÁO CÁO TIẾN ĐỘ CÔNG TÁC GIẢI PHÓNG MẶT BẰNG',
    khoang: `Từ ngày ${ngayVN(tuNgay)} đến ngày ${ngayVN(denNgay)}`,
    phan: [{ ten: 'I. Công tác giải phóng mặt bằng', muc }],
  };
}
