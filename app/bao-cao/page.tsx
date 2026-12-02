import { canVaiTro } from '../../lib/auth';

function tuanNay() {
  const h = new Date();
  const thu = (h.getDay() + 6) % 7; // thứ hai = 0
  const dau = new Date(h.getTime() - thu * 86400000);
  const cuoi = new Date(dau.getTime() + 6 * 86400000);
  return [dau.toISOString().slice(0, 10), cuoi.toISOString().slice(0, 10)];
}

export default async function BaoCao() {
  await canVaiTro('can_bo', 'lanh_dao');
  const [tu, den] = tuanNay();
  return (
    <>
      <h1>Báo cáo tiến độ tuần gửi UBND xã</h1>
      <form action="/bao-cao/tai" method="get" className="the hang">
        <label>Từ ngày<input type="date" name="tu" defaultValue={tu} required /></label>
        <label>Đến ngày<input type="date" name="den" defaultValue={den} required /></label>
        <button type="submit">Tải báo cáo (Word)</button>
      </form>
      <p className="mo">Báo cáo gồm phần công tác GPMB: mỗi dự án một mục, tiến độ gạch đầu dòng. Cán bộ nhận báo cáo các dự án mình phụ trách; lãnh đạo nhận mọi dự án.</p>
    </>
  );
}
