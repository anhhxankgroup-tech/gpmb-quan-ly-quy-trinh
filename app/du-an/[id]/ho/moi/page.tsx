import Link from 'next/link';
import { canVaiTro } from '../../../../../lib/auth';
import { taoHo } from '../../../../actions';

export default async function HoMoi({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ loi?: string }> }) {
  await canVaiTro('can_bo');
  const { id } = await params;
  const sp = await searchParams;
  return (
    <>
      <p><Link href={`/du-an/${id}`}>← Dự án</Link></p>
      <h1>Lập hồ sơ hộ bị thu hồi</h1>
      {sp.loi && <div className="loi">{sp.loi}</div>}
      <form action={taoHo} className="the hang">
        <input type="hidden" name="du_an_id" value={id} />
        <label>Mã hộ<input name="ma_ho" required size={10} /></label>
        <label>Tên chủ hộ<input name="ten_chu_ho" required size={30} /></label>
        <label>Địa chỉ<input name="dia_chi" size={30} /></label>
        <label>Khẩu giao ruộng<input name="khau_giao" type="number" min={0} defaultValue={0} style={{ width: 90 }} /></label>
        <label>Khẩu phát sinh<input name="khau_phat_sinh" type="number" min={0} defaultValue={0} style={{ width: 90 }} /></label>
        <label>Khẩu trùng (cùng một người)<input name="khau_trung" type="number" min={0} defaultValue={0} style={{ width: 90 }} /></label>
        <label>Tổng diện tích hộ sở hữu (m²)<input name="tong_dien_tich_so_huu" type="number" min={0} step="any" defaultValue={0} /></label>
        <label>Đợt<input name="dot" type="number" min={1} defaultValue={1} style={{ width: 70 }} /></label>
        <label><span>Phải di chuyển chỗ ở</span><input name="phai_di_chuyen_cho_o" type="checkbox" /></label>
        <button type="submit">Tạo hồ sơ</button>
      </form>
      <p className="mo">Dữ liệu cá nhân của người dân chỉ cán bộ phụ trách và lãnh đạo Ban xem được.</p>
    </>
  );
}
