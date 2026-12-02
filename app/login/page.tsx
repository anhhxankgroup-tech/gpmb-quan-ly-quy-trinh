import { dangNhap } from '../actions';

export default async function Dangnhap({ searchParams }: { searchParams: Promise<{ loi?: string }> }) {
  const sp = await searchParams;
  return (
    <div className="the" style={{ maxWidth: 380, margin: '40px auto' }}>
      <h1>Đăng nhập</h1>
      {sp.loi && <div className="loi">{sp.loi}</div>}
      <form action={dangNhap} style={{ display: 'grid', gap: 10 }}>
        <label>Email<br /><input name="email" type="email" required style={{ width: '100%' }} /></label>
        <label>Mật khẩu<br /><input name="matkhau" type="password" required style={{ width: '100%' }} /></label>
        <button type="submit">Đăng nhập</button>
      </form>
      <p className="mo">Tài khoản do quản trị hệ thống cấp. Không có chức năng tự đăng ký.</p>
    </div>
  );
}
