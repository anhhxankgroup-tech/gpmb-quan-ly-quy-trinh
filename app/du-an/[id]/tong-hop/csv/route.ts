import { layHoSo } from '../../../../../lib/auth';
import { tongHopDuAn } from '../../../../../lib/tong-hop';

const o = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const hs = await layHoSo();
  if (!hs || hs.vaiTro === 'quan_tri') return new Response('Không có quyền', { status: 403 });
  const { id } = await params;
  const { dong } = await tongHopDuAn(id);
  const dau = ['Đợt', 'Mã hộ', 'Chủ hộ', 'Tổng bồi thường, hỗ trợ (đ)', 'Đã chi (đ)', 'Kiểm tra'];
  const hang = dong.map((x) => [x.ho.dot, x.ho.ma_ho, x.ho.ten_chu_ho, Math.round(x.tong), Math.round(x.daChi), x.vanDe.length ? x.vanDe.map((v) => v.noiDung).join('; ') : 'Đạt']);
  const csv = '﻿' + [dau, ...hang].map((r) => r.map(o).join(',')).join('\r\n');
  return new Response(csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="tong-hop-phuong-an.csv"' } });
}
