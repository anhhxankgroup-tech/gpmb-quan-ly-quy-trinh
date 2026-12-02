// Kiểm thử tích hợp trên Supabase THẬT (đăng nhập thật, phân quyền theo dòng thật). Tự bỏ qua nếu chưa có khoá trong biến môi trường.
// Chạy: node --env-file=.env.local ./node_modules/vitest/vitest.mjs run tests/tich-hop.test.ts
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { tinhHo } from '../lib/engine/tinh-boi-thuong';

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY;
const co = Boolean(URL && ANON && SERVICE);
const hau = Date.now().toString(36);
const mat = 'Tm!' + hau + 'Aa9x';
const email = (v: string) => `tichhop-${v}-${hau}@gpmb-mau.test`;

describe.skipIf(!co)('Tích hợp trên Supabase thật (luồng A, B, C và quản trị)', () => {
  let ad: SupabaseClient;
  const ids: Record<string, string> = {};
  let duAnId = '';
  let hoId = '';
  const dangNhap = async (v: string) => {
    const c = createClient(URL!, ANON!, { auth: { autoRefreshToken: false, persistSession: false } });
    const { error } = await c.auth.signInWithPassword({ email: email(v), password: mat });
    if (error) throw error;
    return c;
  };

  beforeAll(async () => {
    ad = createClient(URL!, SERVICE!, { auth: { autoRefreshToken: false, persistSession: false } });
    for (const [v, vaiTro] of [['a', 'can_bo'], ['b', 'can_bo'], ['l', 'lanh_dao'], ['q', 'quan_tri']] as const) {
      const { data, error } = await ad.auth.admin.createUser({ email: email(v), password: mat, email_confirm: true, user_metadata: { ho_ten: 'Tích hợp ' + v } });
      if (error) throw error;
      ids[v] = data.user.id;
      await ad.from('profiles').update({ vai_tro: vaiTro }).eq('id', data.user.id);
    }
  });

  afterAll(async () => {
    if (duAnId) await ad.from('du_an').delete().eq('id', duAnId);
    for (const id of Object.values(ids)) await ad.auth.admin.deleteUser(id);
  });

  it('TC70 đăng nhập đúng vào được, sai mật khẩu bị từ chối (FR26)', async () => {
    const c = createClient(URL!, ANON!, { auth: { autoRefreshToken: false, persistSession: false } });
    expect((await c.auth.signInWithPassword({ email: email('a'), password: 'sai-mat-khau' })).error).not.toBeNull();
    expect((await c.auth.signInWithPassword({ email: email('a'), password: mat })).error).toBeNull();
  });

  it('TC71 cán bộ tạo dự án và 15 bước (FR01)', async () => {
    const a = await dangNhap('a');
    const { data, error } = await a.from('du_an').insert({ ten: 'Dự án kiểm thử tích hợp ' + hau, can_bo_phu_trach: ids.a }).select('id').single();
    expect(error).toBeNull();
    duAnId = data!.id;
    const r = await a.from('buoc_du_an').insert(Array.from({ length: 15 }, (_, i) => ({ du_an_id: duAnId, so_buoc: i + 1 })));
    expect(r.error).toBeNull();
    expect((await a.from('buoc_du_an').select('so_buoc').eq('du_an_id', duAnId)).data).toHaveLength(15);
  });

  it('TC72 lập hồ sơ hộ, thửa đất, kiểm đếm; tính ra đúng 104.228.000 đ (FR02 - FR08, NFR01)', async () => {
    const a = await dangNhap('a');
    const h = await a.from('ho').insert({ du_an_id: duAnId, ma_ho: 'H01', ten_chu_ho: 'Hộ A (giả)', khau_giao: 3, khau_phat_sinh: 4, tong_dien_tich_so_huu: 1000 }).select('*').single();
    expect(h.error).toBeNull();
    hoId = h.data!.id;
    await a.from('thua_dat').insert({ ho_id: hoId, dien_tich_thu_hoi: 100, don_gia: 155000, loai_dat: 'Đất trồng lúa', dat_nong_nghiep: true });
    await a.from('kiem_dem').insert({ ho_id: hoId, loai: 'hoa_mau', ten: 'Lúa tẻ', so_luong: 100, don_gia: 7700 });
    const t = (await a.from('thua_dat').select('*').eq('ho_id', hoId)).data!;
    const k = (await a.from('kiem_dem').select('*').eq('ho_id', hoId)).data!;
    const kq = tinhHo(
      { khauGiao: h.data!.khau_giao, khauPhatSinh: h.data!.khau_phat_sinh, khauTrung: 0, tongDienTichSoHuu: Number(h.data!.tong_dien_tich_so_huu), phaiDiChuyenChoO: false },
      t.map((x) => ({ loaiDat: x.loai_dat, datNongNghiep: x.dat_nong_nghiep, dienTichThuHoi: Number(x.dien_tich_thu_hoi), donGia: Number(x.don_gia) })),
      k.map((x) => ({ ten: x.ten, dienTichHoacSoLuong: Number(x.so_luong), donGia: Number(x.don_gia) })),
    );
    expect(kq.tong).toBe(104228000);
  });

  it('TC73 lưu phương án thành phiên bản, không trùng phiên bản (FR09)', async () => {
    const a = await dangNhap('a');
    expect((await a.from('phuong_an').insert({ ho_id: hoId, phien_ban: 1, ket_qua: [], tong: 104228000, tham_so: {} })).error).toBeNull();
    expect((await a.from('phuong_an').insert({ ho_id: hoId, phien_ban: 1, ket_qua: [], tong: 1, tham_so: {} })).error).not.toBeNull();
  });

  it('TC74 cập nhật bước của hộ và dự án (FR11, FR12)', async () => {
    const a = await dangNhap('a');
    await a.from('buoc_ho').insert({ ho_id: hoId, so_buoc: 2, trang_thai: 'da_xong', ngay_bat_dau: '2026-12-01', ngay_hoan_thanh: '2026-12-02' });
    expect((await a.from('buoc_ho').select('trang_thai').eq('ho_id', hoId).eq('so_buoc', 2)).data![0].trang_thai).toBe('da_xong');
    expect((await a.from('buoc_du_an').update({ trang_thai: 'dang_lam', ngay_bat_dau: '2026-12-01' }).eq('du_an_id', duAnId).eq('so_buoc', 1)).error).toBeNull();
  });

  it('TC75 ghi nhận chi trả và giấy tờ theo bước (FR17, FR18)', async () => {
    const a = await dangNhap('a');
    expect((await a.from('chi_tra').insert({ ho_id: hoId, so_tien: 50000000, so_phieu_chi: 'PC01' })).error).toBeNull();
    expect((await a.from('giay_to_buoc').insert({ du_an_id: duAnId, ho_id: hoId, so_buoc: 2, loai: 'Biên bản họp', ten_tep: 'bb.pdf' })).error).toBeNull();
  });

  it('TC76 cán bộ khác không thấy và không sửa được dữ liệu hộ (NFR03)', async () => {
    const b = await dangNhap('b');
    expect((await b.from('ho').select('id').eq('id', hoId)).data).toHaveLength(0);
    await b.from('ho').update({ ten_chu_ho: 'bị sửa' }).eq('id', hoId);
    expect((await ad.from('ho').select('ten_chu_ho').eq('id', hoId).single()).data!.ten_chu_ho).toBe('Hộ A (giả)');
  });

  it('TC77 lãnh đạo xem được mọi dự án và duyệt được bước (FR16)', async () => {
    const l = await dangNhap('l');
    expect((await l.from('ho').select('id').eq('id', hoId)).data).toHaveLength(1);
    await l.from('buoc_du_an').update({ da_duyet: true, nguoi_duyet: ids.l }).eq('du_an_id', duAnId).eq('so_buoc', 1);
    expect((await ad.from('buoc_du_an').select('da_duyet').eq('du_an_id', duAnId).eq('so_buoc', 1).single()).data!.da_duyet).toBe(true);
  });

  it('TC78 quản trị không xem được dữ liệu hộ nhưng đọc được tham số và nhật ký (FR22 - FR25, NFR03)', async () => {
    const q = await dangNhap('q');
    expect((await q.from('ho').select('id').eq('id', hoId)).data).toHaveLength(0);
    expect((await q.from('tham_so_tinh').select('ma')).data!.length).toBeGreaterThanOrEqual(9);
    expect((await q.from('nhat_ky').select('id').eq('bang', 'ho').limit(1)).data!.length).toBe(1);
  });

  it('TC79 quản trị sửa được tham số, cán bộ thì không (FR24)', async () => {
    const a = await dangNhap('a');
    await a.from('tham_so_tinh').update({ gia_tri: 1 }).eq('ma', 'gia_gao_kg');
    expect(Number((await ad.from('tham_so_tinh').select('gia_tri').eq('ma', 'gia_gao_kg').single()).data!.gia_tri)).toBe(16600);
    const q = await dangNhap('q');
    expect((await q.from('tham_so_tinh').update({ cap_nhat_luc: new Date().toISOString() }).eq('ma', 'gia_gao_kg')).error).toBeNull();
  });

  it('TC80 tài khoản bị khoá không còn dữ liệu (FR22)', async () => {
    await ad.from('profiles').update({ khoa: true }).eq('id', ids.a);
    const a = await dangNhap('a');
    expect((await a.from('du_an').select('id')).data).toHaveLength(0);
  });
});
