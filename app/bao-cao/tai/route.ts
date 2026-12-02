import { layHoSo } from '../../../lib/auth';
import { supabaseServer } from '../../../lib/supabase/server';
import { buocDaGhi, giayToDaCo, homNay } from '../../../lib/du-lieu';
import { BUOC, canhBao, tyLeHoanThanh } from '../../../lib/engine/tien-do';
import { dungBaoCaoTuan, type DuAnBaoCao } from '../../../lib/engine/bao-cao-tuan';
import { baoCaoRaDocx } from '../../../lib/bao-cao-docx';

export async function GET(req: Request) {
  const hs = await layHoSo();
  if (!hs || hs.vaiTro === 'quan_tri') return new Response('Không có quyền', { status: 403 });
  const url = new URL(req.url);
  const tu = url.searchParams.get('tu') ?? '';
  const den = url.searchParams.get('den') ?? '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tu) || !/^\d{4}-\d{2}-\d{2}$/.test(den) || tu > den) return new Response('Khoảng ngày không hợp lệ', { status: 400 });

  const sb = await supabaseServer();
  const { data: ds } = await sb.from('du_an').select('id, ten, ngay_bat_dau, tong_ngay_toi_da').order('ten');
  const ids = (ds ?? []).map((d) => d.id);
  const [buoc, gt, ho] = ids.length
    ? await Promise.all([
        sb.from('buoc_du_an').select('*').in('du_an_id', ids),
        sb.from('giay_to_buoc').select('du_an_id, so_buoc, loai, ho_id').in('du_an_id', ids),
        sb.from('ho').select('id, du_an_id').in('du_an_id', ids),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }];
  const hom = homNay();
  const duAn: DuAnBaoCao[] = (ds ?? []).map((d) => {
    const rows = (buoc.data ?? []).filter((b) => b.du_an_id === d.id);
    const ghi = rows.map(buocDaGhi);
    const cb = canhBao(ghi, (gt.data ?? []).filter((x) => x.du_an_id === d.id && !x.ho_id).map(giayToDaCo), hom, d.tong_ngay_toi_da ? { ngayBatDau: d.ngay_bat_dau, tongNgay: d.tong_ngay_toi_da } : null);
    const ten = (so: number) => BUOC.find((b) => b.so === so)?.ten ?? '';
    return {
      ten: d.ten,
      soHo: (ho.data ?? []).filter((h) => h.du_an_id === d.id).length,
      tyLeHoanThanh: tyLeHoanThanh(ghi),
      buocXongTrongKy: rows.filter((r) => r.trang_thai === 'da_xong' && r.ngay_hoan_thanh && r.ngay_hoan_thanh >= tu && r.ngay_hoan_thanh <= den).map((r) => ({ so: r.so_buoc, ten: ten(r.so_buoc), ngay: r.ngay_hoan_thanh as string })),
      buocDangLam: rows.filter((r) => r.trang_thai === 'dang_lam').map((r) => ({ so: r.so_buoc, ten: ten(r.so_buoc) })),
      canhBao: cb.filter((c) => c.loai === 'tre_han' || c.loai === 'vuot_moc_tong').map((c) => c.noiDung),
    };
  });
  const buf = await baoCaoRaDocx(dungBaoCaoTuan(duAn, tu, den));
  return new Response(new Uint8Array(buf), {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Disposition': `attachment; filename="bao-cao-tien-do-${tu}_${den}.docx"`,
    },
  });
}
