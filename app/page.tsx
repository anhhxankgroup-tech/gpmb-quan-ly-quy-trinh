import Link from 'next/link';
import { redirect } from 'next/navigation';
import { canDangNhap } from '../lib/auth';
import { supabaseServer } from '../lib/supabase/server';
import { buocDaGhi, giayToDaCo, homNay, ngayVN } from '../lib/du-lieu';
import { canhBao, tyLeHoanThanh } from '../lib/engine/tien-do';
import { doiMatKhau } from './actions';

export default async function TrangChu({ searchParams }: { searchParams: Promise<{ loi?: string; ok?: string }> }) {
  const hs = await canDangNhap();
  if (hs.vaiTro === 'quan_tri') redirect('/quan-tri');
  const sp = await searchParams;
  const sb = await supabaseServer();
  const { data: ds } = await sb.from('du_an').select('id, ten, dia_ban, ngay_bat_dau, tong_ngay_toi_da, trang_thai').order('tao_luc', { ascending: false });
  const duAn = ds ?? [];
  const ids = duAn.map((d) => d.id);
  const [buoc, giayTo, ho] = ids.length
    ? await Promise.all([
        sb.from('buoc_du_an').select('du_an_id, so_buoc, trang_thai, ngay_bat_dau, ngay_hoan_thanh').in('du_an_id', ids),
        sb.from('giay_to_buoc').select('du_an_id, so_buoc, loai, ho_id').in('du_an_id', ids),
        sb.from('ho').select('id, du_an_id').in('du_an_id', ids),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }];
  const hom = homNay();

  return (
    <>
      <h1>Dự án giải phóng mặt bằng</h1>
      {sp.loi && <div className="loi">{sp.loi}</div>}
      {sp.ok && <div className="ok">{sp.ok}</div>}
      <p>
        {hs.vaiTro === 'can_bo' && <Link className="nut" href="/du-an/moi">+ Tạo dự án</Link>}{' '}
        <Link className="nut phu" href="/bao-cao">Báo cáo tiến độ tuần (Word)</Link>
      </p>
      <div className="the cuon">
        <table>
          <thead>
            <tr><th>Dự án</th><th>Địa bàn</th><th className="so">Số hộ</th><th>Tiến độ</th><th>Cảnh báo</th><th /></tr>
          </thead>
          <tbody>
            {duAn.length === 0 && <tr><td colSpan={6} className="mo">Chưa có dự án nào.</td></tr>}
            {duAn.map((d) => {
              const g = (buoc.data ?? []).filter((b) => b.du_an_id === d.id).map(buocDaGhi);
              const gt = (giayTo.data ?? []).filter((x) => x.du_an_id === d.id && !x.ho_id).map(giayToDaCo);
              const cb = canhBao(g, gt, hom, d.tong_ngay_toi_da ? { ngayBatDau: d.ngay_bat_dau, tongNgay: d.tong_ngay_toi_da } : null);
              const ty = Math.round(tyLeHoanThanh(g) * 100);
              return (
                <tr key={d.id}>
                  <td><Link href={`/du-an/${d.id}`}>{d.ten}</Link><div className="mo">Bắt đầu {ngayVN(d.ngay_bat_dau)}</div></td>
                  <td>{d.dia_ban}</td>
                  <td className="so">{(ho.data ?? []).filter((h) => h.du_an_id === d.id).length}</td>
                  <td><span className="thanh"><i style={{ width: `${ty}%` }} /></span> {ty}%</td>
                  <td className={cb.length ? 'canhbao' : 'mo'}>{cb.length ? `${cb.length} cảnh báo` : 'Không'}</td>
                  <td><Link href={`/du-an/${d.id}`}>Mở</Link></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="the">
        <h3>Đổi mật khẩu</h3>
        <form action={doiMatKhau} className="hang">
          <label>Mật khẩu mới (từ 8 ký tự)<input name="matkhau" type="password" minLength={8} required /></label>
          <button type="submit">Đổi</button>
        </form>
      </div>
    </>
  );
}
