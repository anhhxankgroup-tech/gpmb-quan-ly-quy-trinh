import Link from 'next/link';
import { notFound } from 'next/navigation';
import { canDangNhap } from '../../../../lib/auth';
import { supabaseServer } from '../../../../lib/supabase/server';
import { tien } from '../../../../lib/du-lieu';
import { tongHopDuAn } from '../../../../lib/tong-hop';

export default async function TongHop({ params }: { params: Promise<{ id: string }> }) {
  await canDangNhap();
  const { id } = await params;
  const sb = await supabaseServer();
  const { data: d } = await sb.from('du_an').select('ten').eq('id', id).maybeSingle();
  if (!d) notFound();
  const { dong, theoDot } = await tongHopDuAn(id);
  const tongTatCa = dong.reduce((s, x) => s + x.tong, 0);
  const tongChi = dong.reduce((s, x) => s + x.daChi, 0);
  return (
    <>
      <p><Link href={`/du-an/${id}`}>← {d.ten}</Link></p>
      <h1>Biểu tổng hợp phương án bồi thường, hỗ trợ</h1>
      <p><a className="nut phu" href={`/du-an/${id}/tong-hop/csv`}>Tải bảng (CSV, mở bằng Excel)</a></p>
      <h2>Theo đợt</h2>
      <div className="the cuon">
        <table>
          <thead><tr><th>Đợt</th><th className="so">Số hộ</th><th className="so">Tổng bồi thường, hỗ trợ</th></tr></thead>
          <tbody>
            {theoDot.map((t) => <tr key={t.dot}><td>{t.dot}</td><td className="so">{t.soHo}</td><td className="so">{tien(t.tong)}</td></tr>)}
            <tr><th>Cộng</th><th className="so">{dong.length}</th><th className="so">{tien(tongTatCa)}</th></tr>
          </tbody>
        </table>
        <p className="mo">Kinh phí đã chi trả: {tien(tongChi)} trên tổng phương án {tien(tongTatCa)}.</p>
      </div>
      <h2>Từng hộ và kết quả kiểm tra phương án</h2>
      <div className="the cuon">
        <table>
          <thead><tr><th>Đợt</th><th>Mã hộ</th><th>Chủ hộ</th><th className="so">Tổng</th><th className="so">Đã chi</th><th>Kiểm tra</th></tr></thead>
          <tbody>
            {dong.map((x) => (
              <tr key={x.ho.id}>
                <td>{x.ho.dot}</td><td>{x.ho.ma_ho}</td><td><Link href={`/du-an/${id}/ho/${x.ho.id}`}>{x.ho.ten_chu_ho}</Link></td>
                <td className="so">{tien(x.tong)}</td><td className="so">{tien(x.daChi)}</td>
                <td className={x.vanDe.some((v) => v.muc === 'loi') ? 'canhbao' : 'mo'}>{x.vanDe.length === 0 ? 'Đạt' : x.vanDe.map((v) => v.noiDung).join('; ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
