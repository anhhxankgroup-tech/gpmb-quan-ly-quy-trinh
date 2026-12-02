import Link from 'next/link';
import { notFound } from 'next/navigation';
import { canDangNhap } from '../../../lib/auth';
import { supabaseServer } from '../../../lib/supabase/server';
import { buocDaGhi, giayToDaCo, homNay, ngayVN } from '../../../lib/du-lieu';
import { BUOC, canhBao, tinhTrangCacBuoc, tyLeHoanThanh } from '../../../lib/engine/tien-do';
import { capNhatBuocDuAn, duyetBuoc, themGiayTo, xoaGiayTo } from '../../actions';

const NHAN: Record<string, [string, string]> = {
  chua_lam: ['Chưa làm', ''],
  dang_lam: ['Đang làm', 'dang'],
  da_xong: ['Đã xong', 'xong'],
  tre_han: ['Trễ hạn', 'tre'],
};
const BUOC_CAN_DUYET = new Set([1, 8, 9]);
const TAT_CA_GIAY_TO = [...new Set(BUOC.flatMap((b) => b.giayTo))];

export default async function ChiTietDuAn({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ loi?: string; ok?: string }> }) {
  const hs = await canDangNhap();
  const { id } = await params;
  const sp = await searchParams;
  const sb = await supabaseServer();
  const { data: d } = await sb.from('du_an').select('*').eq('id', id).maybeSingle();
  if (!d) notFound();
  const [buocQ, giayToQ, hoQ, buocHoQ] = await Promise.all([
    sb.from('buoc_du_an').select('*').eq('du_an_id', id).order('so_buoc'),
    sb.from('giay_to_buoc').select('*').eq('du_an_id', id).order('so_buoc').order('ngay'),
    sb.from('ho').select('id, ma_ho, ten_chu_ho, dot').eq('du_an_id', id).order('ma_ho'),
    sb.from('buoc_ho').select('ho_id, so_buoc, trang_thai, ngay_bat_dau, ngay_hoan_thanh'),
  ]);
  const hom = homNay();
  const buoc = buocQ.data ?? [];
  const giayTo = giayToQ.data ?? [];
  const ghi = buoc.map(buocDaGhi);
  const gtDuAn = giayTo.filter((g) => !g.ho_id).map(giayToDaCo);
  const tinhTrang = tinhTrangCacBuoc(ghi, hom);
  const cb = canhBao(ghi, gtDuAn, hom, d.tong_ngay_toi_da ? { ngayBatDau: d.ngay_bat_dau, tongNgay: d.tong_ngay_toi_da } : null);
  const duocSua = hs.vaiTro === 'can_bo' && d.can_bo_phu_trach === hs.id;
  const ho = hoQ.data ?? [];

  return (
    <>
      <p><Link href="/">← Danh sách dự án</Link></p>
      <h1>{d.ten}</h1>
      {sp.loi && <div className="loi">{sp.loi}</div>}
      {sp.ok && <div className="ok">{sp.ok}</div>}
      <div className="the">
        Địa bàn: <b>{d.dia_ban || '—'}</b> · Bắt đầu: <b>{ngayVN(d.ngay_bat_dau)}</b>
        {d.tong_ngay_toi_da ? <> · Mốc tổng thời hạn: <b>{d.tong_ngay_toi_da} ngày</b></> : null} · Tiến độ:{' '}
        <b>{Math.round(tyLeHoanThanh(ghi) * 100)}%</b> các bước bắt buộc
        <div style={{ marginTop: 8 }}>
          <Link className="nut phu" href={`/du-an/${id}/tong-hop`}>Biểu tổng hợp phương án</Link>{' '}
          {duocSua && <Link className="nut" href={`/du-an/${id}/ho/moi`}>+ Thêm hộ</Link>}
        </div>
      </div>

      <h2>Cảnh báo</h2>
      <div className="the">
        {cb.length === 0 ? <span className="mo">Không có cảnh báo.</span> : <ul>{cb.map((c, i) => <li key={i} className="canhbao">{c.noiDung}</li>)}</ul>}
      </div>

      <h2>15 bước theo Quyết định 105/2026/QĐ-UBND</h2>
      <div className="the cuon">
        <table>
          <thead><tr><th>Bước</th><th>Trạng thái</th><th>Hạn chót</th><th>Cập nhật</th><th>Duyệt</th></tr></thead>
          <tbody>
            {BUOC.map((b) => {
              const t = tinhTrang.find((x) => x.so === b.so)!;
              const r = buoc.find((x) => x.so_buoc === b.so);
              const [chu, lop] = NHAN[t.trangThai];
              return (
                <tr key={b.so}>
                  <td><b>{b.so}.</b> {b.ten}{b.hanNgay ? <div className="mo">Thời hạn luật định {b.hanNgay} ngày</div> : null}</td>
                  <td><span className={`nhan ${lop}`}>{chu}</span>{t.conLaiNgay !== null && t.trangThai !== 'da_xong' ? <div className="mo">{t.conLaiNgay >= 0 ? `còn ${t.conLaiNgay} ngày` : `trễ ${-t.conLaiNgay} ngày`}</div> : null}</td>
                  <td>{ngayVN(t.hanChot)}</td>
                  <td>
                    {duocSua ? (
                      <form action={capNhatBuocDuAn} className="hang">
                        <input type="hidden" name="du_an_id" value={id} /><input type="hidden" name="so_buoc" value={b.so} />
                        <label>Trạng thái<select name="trang_thai" defaultValue={r?.trang_thai ?? 'chua_lam'}><option value="chua_lam">Chưa làm</option><option value="dang_lam">Đang làm</option><option value="da_xong">Đã xong</option></select></label>
                        <label>Bắt đầu<input type="date" name="ngay_bat_dau" defaultValue={r?.ngay_bat_dau ?? ''} /></label>
                        <label>Hoàn thành<input type="date" name="ngay_hoan_thanh" defaultValue={r?.ngay_hoan_thanh ?? ''} /></label>
                        <button type="submit">Lưu</button>
                      </form>
                    ) : <span className="mo">{ngayVN(r?.ngay_bat_dau ?? null)} {r?.ngay_hoan_thanh ? `→ ${ngayVN(r.ngay_hoan_thanh)}` : ''}</span>}
                  </td>
                  <td>
                    {BUOC_CAN_DUYET.has(b.so) ? (
                      r?.da_duyet ? <span className="nhan xong">Đã duyệt</span> : <span className="nhan">Chưa duyệt</span>
                    ) : null}
                    {BUOC_CAN_DUYET.has(b.so) && hs.vaiTro === 'lanh_dao' ? (
                      <form action={duyetBuoc} style={{ marginTop: 4 }}>
                        <input type="hidden" name="du_an_id" value={id} /><input type="hidden" name="so_buoc" value={b.so} />
                        <input type="hidden" name="duyet" value={r?.da_duyet ? '0' : '1'} />
                        <button type="submit" className="phu">{r?.da_duyet ? 'Bỏ duyệt' : 'Duyệt'}</button>
                      </form>
                    ) : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h2>Hồ sơ, văn bản của dự án</h2>
      <div className="the cuon">
        <table>
          <thead><tr><th>Bước</th><th>Giấy tờ</th><th>Tệp</th><th>Ngày</th><th /></tr></thead>
          <tbody>
            {giayTo.filter((g) => !g.ho_id).length === 0 && <tr><td colSpan={5} className="mo">Chưa có.</td></tr>}
            {giayTo.filter((g) => !g.ho_id).map((g) => (
              <tr key={g.id}>
                <td>{g.so_buoc}</td><td>{g.loai}</td>
                <td>{g.duong_dan ? <a href={g.duong_dan} target="_blank" rel="noreferrer">{g.ten_tep || g.duong_dan}</a> : g.ten_tep}</td>
                <td>{ngayVN(g.ngay)}</td>
                <td>{duocSua && <form action={xoaGiayTo}><input type="hidden" name="du_an_id" value={id} /><input type="hidden" name="id" value={g.id} /><button className="xoa">Xoá</button></form>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {duocSua && (
          <form action={themGiayTo} className="hang" style={{ marginTop: 10 }}>
            <input type="hidden" name="du_an_id" value={id} />
            <label>Bước<select name="so_buoc">{BUOC.map((b) => <option key={b.so} value={b.so}>{b.so}</option>)}</select></label>
            <label>Loại giấy tờ<input name="loai" list="ds-giay-to" required /></label>
            <datalist id="ds-giay-to">{TAT_CA_GIAY_TO.map((x) => <option key={x} value={x} />)}</datalist>
            <label>Tên tệp<input name="ten_tep" /></label>
            <label>Đường dẫn<input name="duong_dan" placeholder="https://..." /></label>
            <label>Ngày<input name="ngay" type="date" defaultValue={hom} /></label>
            <button type="submit">Thêm</button>
          </form>
        )}
      </div>

      <h2>Hộ bị thu hồi ({ho.length})</h2>
      <div className="the cuon">
        <table>
          <thead><tr><th>Mã hộ</th><th>Chủ hộ</th><th className="so">Đợt</th><th>Bước hiện tại của hộ</th></tr></thead>
          <tbody>
            {ho.length === 0 && <tr><td colSpan={4} className="mo">Chưa có hộ.</td></tr>}
            {ho.map((h) => {
              const bh = (buocHoQ.data ?? []).filter((x) => x.ho_id === h.id).map((x) => ({ so_buoc: x.so_buoc, trang_thai: x.trang_thai, ngay_bat_dau: x.ngay_bat_dau, ngay_hoan_thanh: x.ngay_hoan_thanh })).map(buocDaGhi);
              const dang = bh.filter((x) => x.trangThai === 'dang_lam').map((x) => x.so);
              const xongMax = Math.max(0, ...bh.filter((x) => x.trangThai === 'da_xong').map((x) => x.so));
              return (
                <tr key={h.id}>
                  <td>{h.ma_ho}</td>
                  <td><Link href={`/du-an/${id}/ho/${h.id}`}>{h.ten_chu_ho}</Link></td>
                  <td className="so">{h.dot}</td>
                  <td>{dang.length ? `Đang làm bước ${dang.join(', ')}` : xongMax ? `Đã xong đến bước ${xongMax}` : 'Chưa bắt đầu'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
