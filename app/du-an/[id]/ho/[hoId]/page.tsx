import Link from 'next/link';
import { notFound } from 'next/navigation';
import { canDangNhap } from '../../../../../lib/auth';
import { supabaseServer } from '../../../../../lib/supabase/server';
import { buocDaGhi, giayToDaCo, hoaMau, homNay, laHoaMau, layThamSo, ngayVN, thongTinHo, thuaDat, tien, type HoDb, type KiemDemDb, type ThuaDb } from '../../../../../lib/du-lieu';
import { tinhHo } from '../../../../../lib/engine/tinh-boi-thuong';
import { kiemTraHo } from '../../../../../lib/engine/kiem-tra-phuong-an';
import { BUOC, canhBao, tinhTrangCacBuoc } from '../../../../../lib/engine/tien-do';
import { capNhatBuocHo, capNhatHo, luuPhuongAn, themChiTra, themGiayTo, themKiemDem, themThua, xoaChiTra, xoaGiayTo, xoaKiemDem, xoaThua } from '../../../../actions';

const Y_KIEN = { dong_y: 'Đồng ý', khong_dong_y: 'Không đồng ý', khac: 'Ý kiến khác' } as const;
const NHAN: Record<string, [string, string]> = { chua_lam: ['Chưa làm', ''], dang_lam: ['Đang làm', 'dang'], da_xong: ['Đã xong', 'xong'], tre_han: ['Trễ hạn', 'tre'] };
const TAT_CA_GIAY_TO = [...new Set(BUOC.flatMap((b) => b.giayTo))];

export default async function HoSoHo({ params, searchParams }: { params: Promise<{ id: string; hoId: string }>; searchParams: Promise<{ loi?: string; ok?: string }> }) {
  const hs = await canDangNhap();
  const { id, hoId } = await params;
  const sp = await searchParams;
  const sb = await supabaseServer();
  const { data: hoRaw } = await sb.from('ho').select('*').eq('id', hoId).eq('du_an_id', id).maybeSingle();
  if (!hoRaw) notFound();
  const ho = hoRaw as HoDb;
  const [duAnQ, thuaQ, kdQ, buocQ, gtQ, ctQ, paQ, ts] = await Promise.all([
    sb.from('du_an').select('can_bo_phu_trach').eq('id', id).single(),
    sb.from('thua_dat').select('*').eq('ho_id', hoId).order('so_to').order('so_thua'),
    sb.from('kiem_dem').select('*').eq('ho_id', hoId).order('ten'),
    sb.from('buoc_ho').select('*').eq('ho_id', hoId).order('so_buoc'),
    sb.from('giay_to_buoc').select('*').eq('ho_id', hoId).order('so_buoc'),
    sb.from('chi_tra').select('*').eq('ho_id', hoId).order('ngay'),
    sb.from('phuong_an').select('phien_ban, tong, tao_luc').eq('ho_id', hoId).order('phien_ban', { ascending: false }),
    layThamSo(sb),
  ]);
  const duocSua = hs.vaiTro === 'can_bo' && duAnQ.data?.can_bo_phu_trach === hs.id;
  const thua = (thuaQ.data ?? []) as ThuaDb[];
  const kd = (kdQ.data ?? []) as KiemDemDb[];
  const hom = homNay();

  // Luồng B: tính và kiểm tra (chạy ngay trên dữ liệu hiện có, người dùng thấy từng bước tính)
  const kqTinh = tinhHo(thongTinHo(ho), thua.map(thuaDat), kd.filter(laHoaMau).map(hoaMau), ho.so_ngay_ban_giao, ts);
  const vanDe = kiemTraHo(thongTinHo(ho), thua.map(thuaDat), kd.filter(laHoaMau).map(hoaMau));

  // Luồng C: bước của hộ
  const ghi = (buocQ.data ?? []).map(buocDaGhi);
  const tinhTrang = tinhTrangCacBuoc(ghi, hom);
  const cb = canhBao(ghi, (gtQ.data ?? []).map(giayToDaCo), hom);
  const tongDaChi = (ctQ.data ?? []).reduce((s, c) => s + Number(c.so_tien), 0);
  const goc = `/du-an/${id}`;

  return (
    <>
      <p><Link href={goc}>← Dự án</Link></p>
      <h1>Hộ {ho.ma_ho}: {ho.ten_chu_ho}</h1>
      {sp.loi && <div className="loi">{sp.loi}</div>}
      {sp.ok && <div className="ok">{sp.ok}</div>}

      <h2>1. Hồ sơ hộ</h2>
      <form action={capNhatHo} className="the hang">
        <input type="hidden" name="du_an_id" value={id} /><input type="hidden" name="ho_id" value={hoId} />
        <label>Tên chủ hộ<input name="ten_chu_ho" defaultValue={ho.ten_chu_ho} disabled={!duocSua} required /></label>
        <label>Địa chỉ<input name="dia_chi" defaultValue={ho.dia_chi} disabled={!duocSua} /></label>
        <label>Khẩu giao<input name="khau_giao" type="number" min={0} defaultValue={ho.khau_giao} style={{ width: 80 }} disabled={!duocSua} /></label>
        <label>Khẩu phát sinh<input name="khau_phat_sinh" type="number" min={0} defaultValue={ho.khau_phat_sinh} style={{ width: 80 }} disabled={!duocSua} /></label>
        <label>Khẩu trùng<input name="khau_trung" type="number" min={0} defaultValue={ho.khau_trung} style={{ width: 80 }} disabled={!duocSua} /></label>
        <label>Tổng DT sở hữu (m²)<input name="tong_dien_tich_so_huu" type="number" min={0} step="any" defaultValue={ho.tong_dien_tich_so_huu} disabled={!duocSua} /></label>
        <label>Đợt<input name="dot" type="number" min={1} defaultValue={ho.dot} style={{ width: 70 }} disabled={!duocSua} /></label>
        <label>Số ngày bàn giao kể từ QĐ thu hồi<input name="so_ngay_ban_giao" type="number" min={0} defaultValue={ho.so_ngay_ban_giao ?? ''} style={{ width: 90 }} disabled={!duocSua} /></label>
        <label>Phải di chuyển chỗ ở<input name="phai_di_chuyen_cho_o" type="checkbox" defaultChecked={ho.phai_di_chuyen_cho_o} disabled={!duocSua} /></label>
        {duocSua && <button type="submit">Lưu hồ sơ</button>}
      </form>

      <h2>2. Thửa đất bị thu hồi</h2>
      <div className="the cuon">
        <table>
          <thead><tr><th>Tờ</th><th>Thửa</th><th>Xứ đồng</th><th>Loại đất</th><th>Nông nghiệp</th><th className="so">DT thu hồi (m²)</th><th className="so">Đơn giá (đ/m²)</th><th /></tr></thead>
          <tbody>
            {thua.length === 0 && <tr><td colSpan={8} className="mo">Chưa có thửa đất.</td></tr>}
            {thua.map((t) => (
              <tr key={t.id}>
                <td>{t.so_to}</td><td>{t.so_thua}</td><td>{t.xu_dong}</td><td>{t.loai_dat}</td><td>{t.dat_nong_nghiep ? 'Có' : 'Không'}</td>
                <td className="so">{t.dien_tich_thu_hoi}</td><td className="so">{Number(t.don_gia).toLocaleString('vi-VN')}</td>
                <td>{duocSua && <form action={xoaThua}><input type="hidden" name="du_an_id" value={id} /><input type="hidden" name="ho_id" value={hoId} /><input type="hidden" name="id" value={t.id} /><button className="xoa">Xoá</button></form>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {duocSua && (
          <form action={themThua} className="hang" style={{ marginTop: 10 }}>
            <input type="hidden" name="du_an_id" value={id} /><input type="hidden" name="ho_id" value={hoId} />
            <label>Tờ<input name="so_to" size={4} /></label><label>Thửa<input name="so_thua" size={4} /></label><label>Xứ đồng<input name="xu_dong" size={10} /></label>
            <label>Loại đất<input name="loai_dat" defaultValue="Đất trồng lúa" size={14} /></label>
            <label>Nông nghiệp<input name="dat_nong_nghiep" type="checkbox" defaultChecked /></label>
            <label>DT thu hồi (m²)<input name="dien_tich_thu_hoi" type="number" step="any" min={0} required style={{ width: 110 }} /></label>
            <label>Đơn giá (đ/m²)<input name="don_gia" type="number" step="any" min={0} required style={{ width: 110 }} /></label>
            <button type="submit">Thêm thửa</button>
          </form>
        )}
      </div>

      <h2>3. Kiểm đếm cây cối, hoa màu, vật kiến trúc</h2>
      <div className="the cuon">
        <table>
          <thead><tr><th>Loại</th><th>Tên</th><th>Đơn vị</th><th className="so">Số lượng</th><th className="so">Đơn giá</th><th>Ghi chú</th><th /></tr></thead>
          <tbody>
            {kd.length === 0 && <tr><td colSpan={7} className="mo">Chưa kiểm đếm.</td></tr>}
            {kd.map((k) => (
              <tr key={k.id}>
                <td>{k.loai === 'hoa_mau' ? 'Hoa màu' : k.loai === 'cay' ? 'Cây' : 'Vật kiến trúc'}</td><td>{k.ten}</td><td>{k.don_vi}</td>
                <td className="so">{k.so_luong}</td><td className="so">{Number(k.don_gia).toLocaleString('vi-VN')}</td><td>{k.ghi_chu}</td>
                <td>{duocSua && <form action={xoaKiemDem}><input type="hidden" name="du_an_id" value={id} /><input type="hidden" name="ho_id" value={hoId} /><input type="hidden" name="id" value={k.id} /><button className="xoa">Xoá</button></form>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {duocSua && (
          <form action={themKiemDem} className="hang" style={{ marginTop: 10 }}>
            <input type="hidden" name="du_an_id" value={id} /><input type="hidden" name="ho_id" value={hoId} />
            <label>Loại<select name="loai"><option value="hoa_mau">Hoa màu</option><option value="cay">Cây</option><option value="vat_kien_truc">Vật kiến trúc</option></select></label>
            <label>Tên<input name="ten" required /></label><label>Đơn vị<input name="don_vi" defaultValue="m2" size={6} /></label>
            <label>Số lượng<input name="so_luong" type="number" step="any" min={0} required style={{ width: 100 }} /></label>
            <label>Đơn giá<input name="don_gia" type="number" step="any" min={0} required style={{ width: 100 }} /></label>
            <label>Ghi chú<input name="ghi_chu" /></label>
            <button type="submit">Thêm</button>
          </form>
        )}
        <p className="mo">Vật kiến trúc được ghi nhận; đơn giá xây dựng tính theo Quyết định 18/2026/QĐ-UBND chưa nằm trong phạm vi bộ tính của bản này.</p>
      </div>

      <h2>4. Tính bồi thường, hỗ trợ</h2>
      <div className="the cuon">
        {vanDe.length > 0 && (
          <ul>{vanDe.map((v, i) => <li key={i} className={v.muc === 'loi' ? 'canhbao' : 'mo'}>{v.muc === 'loi' ? 'Lỗi: ' : 'Lưu ý: '}{v.noiDung}</li>)}</ul>
        )}
        <table>
          <thead><tr><th>Khoản</th><th>Cách tính</th><th className="so">Thành tiền</th></tr></thead>
          <tbody>
            {kqTinh.cacKhoan.map((k) => <tr key={k.ma}><td>{k.ten}</td><td className="mo">{k.phepTinh}</td><td className="so">{tien(k.thanhTien)}</td></tr>)}
            <tr><th colSpan={2}>Tổng</th><th className="so">{tien(kqTinh.tong)}</th></tr>
          </tbody>
        </table>
        <p className="mo">Tham số đang dùng: K = {ts.heSoK}, hệ số chuyển đổi nghề {ts.heSoChuyenDoiNghe}, giá gạo {ts.giaGaoKg.toLocaleString('vi-VN')} đ/kg (quản trị sửa ở mục Tham số).</p>
        {duocSua && (
          <form action={luuPhuongAn}><input type="hidden" name="du_an_id" value={id} /><input type="hidden" name="ho_id" value={hoId} /><button type="submit" disabled={vanDe.some((v) => v.muc === 'loi')}>Lưu thành phương án</button></form>
        )}
        {(paQ.data ?? []).length > 0 && (
          <p className="mo">Đã lưu: {(paQ.data ?? []).map((p) => `phiên bản ${p.phien_ban} (${tien(Number(p.tong))})`).join('; ')}</p>
        )}
      </div>

      <h2>5. Tiến độ của hộ qua 15 bước</h2>
      {cb.length > 0 && <div className="the"><ul>{cb.map((c, i) => <li key={i} className="canhbao">{c.noiDung}</li>)}</ul></div>}
      <div className="the cuon">
        <table>
          <thead><tr><th>Bước</th><th>Trạng thái</th><th>Cập nhật</th></tr></thead>
          <tbody>
            {BUOC.map((b) => {
              const r = (buocQ.data ?? []).find((x) => x.so_buoc === b.so);
              const t = tinhTrang.find((x) => x.so === b.so)!;
              const [chu, lop] = NHAN[t.trangThai];
              return (
                <tr key={b.so}>
                  <td><b>{b.so}.</b> {b.ten}</td>
                  <td><span className={`nhan ${lop}`}>{chu}</span>{r?.y_kien ? <div className="mo">Ý kiến: {Y_KIEN[r.y_kien as keyof typeof Y_KIEN]}</div> : null}</td>
                  <td>
                    {duocSua ? (
                      <form action={capNhatBuocHo} className="hang">
                        <input type="hidden" name="du_an_id" value={id} /><input type="hidden" name="ho_id" value={hoId} /><input type="hidden" name="so_buoc" value={b.so} />
                        <select name="trang_thai" defaultValue={r?.trang_thai ?? 'chua_lam'}><option value="chua_lam">Chưa làm</option><option value="dang_lam">Đang làm</option><option value="da_xong">Đã xong</option></select>
                        <input type="date" name="ngay_bat_dau" defaultValue={r?.ngay_bat_dau ?? ''} /><input type="date" name="ngay_hoan_thanh" defaultValue={r?.ngay_hoan_thanh ?? ''} />
                        {[7, 14, 15].includes(b.so) && <select name="y_kien" defaultValue={r?.y_kien ?? ''}><option value="">Ý kiến của hộ…</option><option value="dong_y">Đồng ý</option><option value="khong_dong_y">Không đồng ý</option><option value="khac">Ý kiến khác</option></select>}
                        <input name="ghi_chu" placeholder="Ghi chú (vận động, cưỡng chế…)" defaultValue={r?.ghi_chu ?? ''} />
                        <button type="submit">Lưu</button>
                      </form>
                    ) : <span className="mo">{ngayVN(r?.ngay_bat_dau ?? null)} {r?.ngay_hoan_thanh ? `→ ${ngayVN(r.ngay_hoan_thanh)}` : ''}</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h2>6. Hồ sơ, văn bản của hộ</h2>
      <div className="the cuon">
        <table>
          <thead><tr><th>Bước</th><th>Giấy tờ</th><th>Tệp</th><th>Ngày</th><th /></tr></thead>
          <tbody>
            {(gtQ.data ?? []).length === 0 && <tr><td colSpan={5} className="mo">Chưa có.</td></tr>}
            {(gtQ.data ?? []).map((g) => (
              <tr key={g.id}>
                <td>{g.so_buoc}</td><td>{g.loai}</td><td>{g.duong_dan ? <a href={g.duong_dan} target="_blank" rel="noreferrer">{g.ten_tep || g.duong_dan}</a> : g.ten_tep}</td><td>{ngayVN(g.ngay)}</td>
                <td>{duocSua && <form action={xoaGiayTo}><input type="hidden" name="du_an_id" value={id} /><input type="hidden" name="ho_id" value={hoId} /><input type="hidden" name="id" value={g.id} /><button className="xoa">Xoá</button></form>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {duocSua && (
          <form action={themGiayTo} className="hang" style={{ marginTop: 10 }}>
            <input type="hidden" name="du_an_id" value={id} /><input type="hidden" name="ho_id" value={hoId} />
            <label>Bước<select name="so_buoc">{BUOC.map((b) => <option key={b.so} value={b.so}>{b.so}</option>)}</select></label>
            <label>Loại giấy tờ<input name="loai" list="ds-gt-ho" required /></label>
            <datalist id="ds-gt-ho">{TAT_CA_GIAY_TO.map((x) => <option key={x} value={x} />)}</datalist>
            <label>Tên tệp<input name="ten_tep" /></label><label>Đường dẫn<input name="duong_dan" placeholder="https://..." /></label>
            <label>Ngày<input name="ngay" type="date" defaultValue={hom} /></label>
            <button type="submit">Thêm</button>
          </form>
        )}
      </div>

      <h2>7. Chi trả</h2>
      <div className="the cuon">
        <table>
          <thead><tr><th>Ngày</th><th>Số phiếu chi</th><th>Người nhận</th><th className="so">Số tiền</th><th /></tr></thead>
          <tbody>
            {(ctQ.data ?? []).length === 0 && <tr><td colSpan={5} className="mo">Chưa chi trả.</td></tr>}
            {(ctQ.data ?? []).map((c) => (
              <tr key={c.id}>
                <td>{ngayVN(c.ngay)}</td><td>{c.so_phieu_chi}</td><td>{c.nguoi_nhan}</td><td className="so">{tien(Number(c.so_tien))}</td>
                <td>{duocSua && <form action={xoaChiTra}><input type="hidden" name="du_an_id" value={id} /><input type="hidden" name="ho_id" value={hoId} /><input type="hidden" name="id" value={c.id} /><button className="xoa">Xoá</button></form>}</td>
              </tr>
            ))}
            <tr><th colSpan={3}>Đã chi / phương án</th><th className="so">{tien(tongDaChi)} / {tien(kqTinh.tong)}</th><th /></tr>
          </tbody>
        </table>
        {duocSua && (
          <form action={themChiTra} className="hang" style={{ marginTop: 10 }}>
            <input type="hidden" name="du_an_id" value={id} /><input type="hidden" name="ho_id" value={hoId} />
            <label>Ngày<input name="ngay" type="date" defaultValue={hom} /></label><label>Số phiếu chi<input name="so_phieu_chi" /></label>
            <label>Người nhận<input name="nguoi_nhan" /></label><label>Số tiền (đ)<input name="so_tien" type="number" min={1} required /></label>
            <button type="submit">Ghi nhận</button>
          </form>
        )}
      </div>
    </>
  );
}
