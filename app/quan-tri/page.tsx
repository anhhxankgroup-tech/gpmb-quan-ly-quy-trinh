import { canVaiTro, TEN_VAI_TRO } from '../../lib/auth';
import { supabaseServer } from '../../lib/supabase/server';
import { supabaseAdmin } from '../../lib/supabase/admin';
import { capNhatThamSo, datLaiMatKhau, doiVaiTro, ganCanBo, khoaNguoiDung, taoNguoiDung } from './actions';

export default async function QuanTri({ searchParams }: { searchParams: Promise<{ loi?: string; ok?: string }> }) {
  await canVaiTro('quan_tri');
  const sp = await searchParams;
  const sb = await supabaseServer();
  const [pQ, thamSoQ, nkQ, duAnQ, users] = await Promise.all([
    sb.from('profiles').select('id, ho_ten, vai_tro, khoa').order('tao_luc'),
    sb.from('tham_so_tinh').select('*').order('ma'),
    sb.from('nhat_ky').select('id, nguoi_dung, hanh_dong, bang, ban_ghi, luc').order('id', { ascending: false }).limit(60),
    sb.from('du_an').select('id, ten, can_bo_phu_trach').order('ten'),
    supabaseAdmin().auth.admin.listUsers({ perPage: 200 }),
  ]);
  const email = new Map((users.data?.users ?? []).map((u) => [u.id, u.email ?? '']));
  const ten = new Map((pQ.data ?? []).map((p) => [p.id as string, (p.ho_ten as string) || email.get(p.id as string) || '']));
  const canBo = (pQ.data ?? []).filter((p) => p.vai_tro === 'can_bo' && !p.khoa);

  return (
    <>
      <h1>Quản trị hệ thống</h1>
      <p className="mo">Quản trị hệ thống quản lý tài khoản, phân quyền, tham số tính và nhật ký; không xem được dữ liệu cá nhân của người dân.</p>
      {sp.loi && <div className="loi">{sp.loi}</div>}
      {sp.ok && <div className="ok">{sp.ok}</div>}

      <h2>1. Người dùng và phân quyền</h2>
      <div className="the cuon">
        <table>
          <thead><tr><th>Họ tên</th><th>Email</th><th>Vai trò</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
          <tbody>
            {(pQ.data ?? []).map((p) => (
              <tr key={p.id}>
                <td>{p.ho_ten}</td><td>{email.get(p.id) ?? ''}</td>
                <td>
                  <form action={doiVaiTro} className="hang">
                    <input type="hidden" name="id" value={p.id} />
                    <select name="vai_tro" defaultValue={p.vai_tro}>{Object.entries(TEN_VAI_TRO).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
                    <button type="submit" className="phu">Đổi</button>
                  </form>
                </td>
                <td>{p.khoa ? <span className="nhan tre">Đã khoá</span> : <span className="nhan xong">Hoạt động</span>}</td>
                <td>
                  <form action={khoaNguoiDung} style={{ display: 'inline' }}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="khoa" value={p.khoa ? '0' : '1'} /><button className={p.khoa ? 'phu' : 'xoa'}>{p.khoa ? 'Mở khoá' : 'Khoá'}</button></form>
                  <form action={datLaiMatKhau} className="hang" style={{ marginTop: 4 }}><input type="hidden" name="id" value={p.id} /><input type="password" name="matkhau" placeholder="Mật khẩu mới" minLength={8} required /><button className="phu">Đặt lại</button></form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <h3>Tạo tài khoản</h3>
        <form action={taoNguoiDung} className="hang">
          <label>Họ tên<input name="ho_ten" required /></label><label>Email<input name="email" type="email" required /></label>
          <label>Mật khẩu (từ 8 ký tự)<input name="matkhau" type="password" minLength={8} required /></label>
          <label>Vai trò<select name="vai_tro" defaultValue="can_bo">{Object.entries(TEN_VAI_TRO).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <button type="submit">Tạo</button>
        </form>
      </div>

      <h2>2. Gán cán bộ phụ trách dự án</h2>
      <div className="the cuon">
        <table>
          <thead><tr><th>Dự án</th><th>Cán bộ phụ trách</th></tr></thead>
          <tbody>
            {(duAnQ.data ?? []).length === 0 && <tr><td colSpan={2} className="mo">Chưa có dự án.</td></tr>}
            {(duAnQ.data ?? []).map((d) => (
              <tr key={d.id}>
                <td>{d.ten}</td>
                <td>
                  <form action={ganCanBo} className="hang">
                    <input type="hidden" name="du_an_id" value={d.id} />
                    <select name="can_bo" defaultValue={d.can_bo_phu_trach ?? ''}><option value="">(chưa gán)</option>{canBo.map((c) => <option key={c.id} value={c.id}>{ten.get(c.id)}</option>)}</select>
                    <button type="submit" className="phu">Gán</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>3. Tham số tính (có ngày hiệu lực và văn bản căn cứ)</h2>
      <div className="the cuon">
        <table>
          <thead><tr><th>Tham số</th><th>Giá trị</th><th>Hiệu lực từ</th><th>Văn bản căn cứ</th><th /></tr></thead>
          <tbody>
            {(thamSoQ.data ?? []).map((t) => (
              <tr key={t.ma}>
                <td>{t.ten}<div className="mo">{t.ma} ({t.don_vi})</div></td>
                <td colSpan={4}>
                  <form action={capNhatThamSo} className="hang">
                    <input type="hidden" name="ma" value={t.ma} />
                    <input name="gia_tri" defaultValue={t.gia_tri} style={{ width: 110 }} />
                    <input type="date" name="hieu_luc_tu" defaultValue={t.hieu_luc_tu} />
                    <input name="can_cu" defaultValue={t.can_cu} size={44} />
                    <button type="submit" className="phu">Lưu</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>4. Nhật ký hoạt động (60 dòng gần nhất)</h2>
      <div className="the cuon">
        <table>
          <thead><tr><th>Thời điểm</th><th>Người thao tác</th><th>Hành động</th><th>Bảng</th><th>Bản ghi</th></tr></thead>
          <tbody>
            {(nkQ.data ?? []).map((n) => (
              <tr key={n.id}>
                <td>{new Date(n.luc).toLocaleString('vi-VN')}</td><td>{n.nguoi_dung ? ten.get(n.nguoi_dung) ?? n.nguoi_dung : '(hệ thống)'}</td>
                <td>{n.hanh_dong === 'INSERT' ? 'Thêm' : n.hanh_dong === 'UPDATE' ? 'Sửa' : 'Xoá'}</td><td>{n.bang}</td><td className="mo">{n.ban_ghi}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
