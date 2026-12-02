import { canVaiTro } from '../../../lib/auth';
import { homNay } from '../../../lib/du-lieu';
import { taoDuAn } from '../../actions';

export default async function DuAnMoi({ searchParams }: { searchParams: Promise<{ loi?: string }> }) {
  await canVaiTro('can_bo');
  const sp = await searchParams;
  return (
    <>
      <h1>Tạo dự án GPMB</h1>
      {sp.loi && <div className="loi">{sp.loi}</div>}
      <form action={taoDuAn} className="the hang">
        <label>Tên dự án<input name="ten" required size={50} /></label>
        <label>Địa bàn<input name="dia_ban" size={30} /></label>
        <label>Ngày bắt đầu<input name="ngay_bat_dau" type="date" defaultValue={homNay()} /></label>
        <label>Mốc tổng thời hạn (ngày, tuỳ chọn)<input name="tong_ngay" type="number" min={1} /></label>
        <button type="submit">Tạo dự án</button>
      </form>
      <p className="mo">Hệ thống tự tạo 15 bước theo Quyết định 105/2026/QĐ-UBND; bạn là cán bộ phụ trách dự án.</p>
    </>
  );
}
