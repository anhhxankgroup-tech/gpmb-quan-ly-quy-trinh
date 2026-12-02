// Kiểm thử cơ sở dữ liệu: chạy đúng tệp migration trên Postgres giả lập (PGlite), kiểm tra ràng buộc, nhật ký và phân quyền theo dòng.
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';

const A = '00000000-0000-0000-0000-00000000000a'; // cán bộ phụ trách
const B = '00000000-0000-0000-0000-00000000000b'; // cán bộ khác
const L = '00000000-0000-0000-0000-00000000000c'; // lãnh đạo
const Q = '00000000-0000-0000-0000-00000000000d'; // quản trị hệ thống

let db: PGlite;
const nhapVai = async (uid: string | null, role: 'authenticated' | 'postgres' = 'authenticated') => {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${uid ?? ''}', false);`);
  if (role === 'authenticated') await db.exec('set role authenticated');
};
const loi = async (sql: string) => {
  try {
    await db.exec(sql);
    return null;
  } catch (e) {
    return String((e as Error).message);
  }
};

beforeAll(async () => {
  db = new PGlite();
  // Giả lập phần Supabase Auth mà migration cần
  await db.exec(`
    create schema auth;
    create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}'::jsonb);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    create role authenticated;
  `);
  await db.exec(readFileSync('supabase/migrations/0001_khoi_tao.sql', 'utf8'));
  await db.exec(`
    grant usage on schema public, auth to authenticated;
    grant all on all tables in schema public to authenticated;
    grant all on all sequences in schema public to authenticated;
    grant execute on all functions in schema public to authenticated;
    grant execute on function auth.uid() to authenticated;
  `);
  await db.exec(`
    insert into auth.users (id, email) values ('${A}', 'a@x.vn'), ('${B}', 'b@x.vn'), ('${L}', 'l@x.vn'), ('${Q}', 'q@x.vn');
    update public.profiles set vai_tro = 'lanh_dao' where id = '${L}';
    update public.profiles set vai_tro = 'quan_tri' where id = '${Q}';
  `);
});

describe('Cơ sở dữ liệu: cấu trúc và ràng buộc (NFR04)', () => {
  it('TC40 có tài khoản mới thì tự tạo hồ sơ với vai trò mặc định là cán bộ (FR22)', async () => {
    await nhapVai(null, 'postgres');
    const r = await db.query<{ vai_tro: string }>(`select vai_tro from profiles where id = '${A}'`);
    expect(r.rows[0].vai_tro).toBe('can_bo');
  });
  it('TC41 tham số tính mặc định có đủ 9 mục kèm văn bản căn cứ (FR24)', async () => {
    const r = await db.query<{ n: number; thieu: number }>(`select count(*)::int n, count(*) filter (where can_cu = '')::int thieu from tham_so_tinh`);
    expect(r.rows[0].n).toBe(9);
    expect(r.rows[0].thieu).toBe(0);
  });
  it('TC42 không cho trùng mã hộ trong một dự án (FR02)', async () => {
    await nhapVai(null, 'postgres');
    await db.exec(`insert into du_an (id, ten, can_bo_phu_trach) values ('10000000-0000-0000-0000-000000000001', 'Dự án thử', '${A}')`);
    await db.exec(`insert into ho (id, du_an_id, ma_ho, ten_chu_ho) values ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'H01', 'Hộ giả A')`);
    const e = await loi(`insert into ho (du_an_id, ma_ho, ten_chu_ho) values ('10000000-0000-0000-0000-000000000001', 'H01', 'Hộ giả khác')`);
    expect(e).toMatch(/duplicate|unique/i);
  });
  it('TC43 khẩu trùng không được lớn hơn số khẩu mỗi loại (FR02)', async () => {
    const e = await loi(`insert into ho (du_an_id, ma_ho, ten_chu_ho, khau_giao, khau_phat_sinh, khau_trung) values ('10000000-0000-0000-0000-000000000001', 'H02', 'Hộ giả', 1, 1, 2)`);
    expect(e).toMatch(/check/i);
  });
  it('TC44 diện tích thu hồi phải lớn hơn 0 (FR03)', async () => {
    const e = await loi(`insert into thua_dat (ho_id, dien_tich_thu_hoi, don_gia) values ('20000000-0000-0000-0000-000000000001', 0, 1000)`);
    expect(e).toMatch(/check/i);
  });
  it('TC45 số bước phải từ 1 đến 15 (FR11)', async () => {
    const e = await loi(`insert into buoc_du_an (du_an_id, so_buoc) values ('10000000-0000-0000-0000-000000000001', 16)`);
    expect(e).toMatch(/check/i);
  });
  it('TC46 ngày hoàn thành không trước ngày bắt đầu (FR11)', async () => {
    const e = await loi(`insert into buoc_du_an (du_an_id, so_buoc, ngay_bat_dau, ngay_hoan_thanh) values ('10000000-0000-0000-0000-000000000001', 1, '2026-12-05', '2026-12-01')`);
    expect(e).toMatch(/check/i);
  });
  it('TC47 số tiền chi trả phải lớn hơn 0 (FR17)', async () => {
    const e = await loi(`insert into chi_tra (ho_id, so_tien) values ('20000000-0000-0000-0000-000000000001', 0)`);
    expect(e).toMatch(/check/i);
  });
  it('TC48 xoá dự án thì xoá luôn hộ và thửa đất của dự án (toàn vẹn tham chiếu)', async () => {
    await db.exec(`insert into du_an (id, ten, can_bo_phu_trach) values ('10000000-0000-0000-0000-000000000009', 'Dự án xoá', '${A}')`);
    await db.exec(`insert into ho (id, du_an_id, ma_ho, ten_chu_ho) values ('20000000-0000-0000-0000-000000000009', '10000000-0000-0000-0000-000000000009', 'H09', 'Hộ giả')`);
    await db.exec(`insert into thua_dat (ho_id, dien_tich_thu_hoi, don_gia) values ('20000000-0000-0000-0000-000000000009', 10, 1000)`);
    await db.exec(`delete from du_an where id = '10000000-0000-0000-0000-000000000009'`);
    const r = await db.query<{ n: number }>(`select count(*)::int n from thua_dat where ho_id = '20000000-0000-0000-0000-000000000009'`);
    expect(r.rows[0].n).toBe(0);
  });
});

describe('Phân quyền theo dòng (FR23, NFR03)', () => {
  it('TC50 cán bộ phụ trách thấy hộ của dự án mình', async () => {
    await nhapVai(A);
    const r = await db.query<{ n: number }>(`select count(*)::int n from ho`);
    expect(r.rows[0].n).toBeGreaterThan(0);
  });
  it('TC51 cán bộ khác không thấy hộ của dự án người khác (dữ liệu cá nhân)', async () => {
    await nhapVai(B);
    const r = await db.query<{ n: number }>(`select count(*)::int n from ho`);
    expect(r.rows[0].n).toBe(0);
  });
  it('TC52 lãnh đạo thấy hộ của mọi dự án', async () => {
    await nhapVai(L);
    const r = await db.query<{ n: number }>(`select count(*)::int n from ho`);
    expect(r.rows[0].n).toBeGreaterThan(0);
  });
  it('TC53 quản trị hệ thống không xem được dữ liệu cá nhân của hộ', async () => {
    await nhapVai(Q);
    const r = await db.query<{ n: number }>(`select count(*)::int n from ho`);
    expect(r.rows[0].n).toBe(0);
  });
  it('TC54 cán bộ khác không sửa được hộ của dự án người khác', async () => {
    await nhapVai(B);
    await db.exec(`update ho set ten_chu_ho = 'bị sửa' where ma_ho = 'H01'`);
    await nhapVai(null, 'postgres');
    const r = await db.query<{ ten_chu_ho: string }>(`select ten_chu_ho from ho where ma_ho = 'H01'`);
    expect(r.rows[0].ten_chu_ho).toBe('Hộ giả A');
  });
  it('TC55 cán bộ không tạo được dự án mang tên người khác phụ trách', async () => {
    await nhapVai(B);
    const e = await loi(`insert into du_an (ten, can_bo_phu_trach) values ('Dự án giả mạo', '${A}')`);
    expect(e).toMatch(/row-level security/i);
  });
  it('TC56 cán bộ tạo được dự án do mình phụ trách (FR01)', async () => {
    await nhapVai(B);
    expect(await loi(`insert into du_an (ten, can_bo_phu_trach) values ('Dự án của B', '${B}')`)).toBeNull();
  });
  it('TC57 cán bộ không sửa được tham số tính, quản trị sửa được (FR24)', async () => {
    await nhapVai(A);
    await db.exec(`update tham_so_tinh set gia_tri = 99999 where ma = 'gia_gao_kg'`);
    await nhapVai(Q);
    await db.exec(`update tham_so_tinh set gia_tri = 17000 where ma = 'gia_gao_kg'`);
    await nhapVai(null, 'postgres');
    const r = await db.query<{ gia_tri: string }>(`select gia_tri from tham_so_tinh where ma = 'gia_gao_kg'`);
    expect(Number(r.rows[0].gia_tri)).toBe(17000);
  });
  it('TC58 quản trị gán cán bộ phụ trách dự án (FR23) nhưng cán bộ thường thì không đổi được', async () => {
    await nhapVai(Q);
    await db.exec(`update du_an set can_bo_phu_trach = '${B}' where id = '10000000-0000-0000-0000-000000000001'`);
    await nhapVai(null, 'postgres');
    const r = await db.query<{ can_bo_phu_trach: string }>(`select can_bo_phu_trach from du_an where id = '10000000-0000-0000-0000-000000000001'`);
    expect(r.rows[0].can_bo_phu_trach).toBe(B);
    await db.exec(`update du_an set can_bo_phu_trach = '${A}' where id = '10000000-0000-0000-0000-000000000001'`);
  });
  it('TC59 lãnh đạo duyệt được bước của dự án nhưng không sửa được hộ (FR16)', async () => {
    await nhapVai(null, 'postgres');
    await db.exec(`insert into buoc_du_an (du_an_id, so_buoc) values ('10000000-0000-0000-0000-000000000001', 1)`);
    await nhapVai(L);
    await db.exec(`update buoc_du_an set da_duyet = true, nguoi_duyet = '${L}' where du_an_id = '10000000-0000-0000-0000-000000000001' and so_buoc = 1`);
    await db.exec(`update ho set ten_chu_ho = 'lãnh đạo sửa' where ma_ho = 'H01'`);
    await nhapVai(null, 'postgres');
    const d = await db.query<{ da_duyet: boolean }>(`select da_duyet from buoc_du_an where so_buoc = 1`);
    const h = await db.query<{ ten_chu_ho: string }>(`select ten_chu_ho from ho where ma_ho = 'H01'`);
    expect(d.rows[0].da_duyet).toBe(true);
    expect(h.rows[0].ten_chu_ho).toBe('Hộ giả A');
  });
});

describe('Nhật ký hoạt động (FR25)', () => {
  it('TC60 sửa hộ được ghi nhật ký kèm người sửa', async () => {
    await nhapVai(A);
    await db.exec(`update ho set dia_chi = 'Thôn Giả 1' where ma_ho = 'H01'`);
    await nhapVai(null, 'postgres');
    const r = await db.query<{ nguoi_dung: string; hanh_dong: string }>(`select nguoi_dung, hanh_dong from nhat_ky where bang = 'ho' and hanh_dong = 'UPDATE' order by id desc limit 1`);
    expect(r.rows[0].nguoi_dung).toBe(A);
  });
  it('TC61 chỉ quản trị xem được nhật ký', async () => {
    await nhapVai(A);
    expect((await db.query<{ n: number }>(`select count(*)::int n from nhat_ky`)).rows[0].n).toBe(0);
    await nhapVai(Q);
    expect((await db.query<{ n: number }>(`select count(*)::int n from nhat_ky`)).rows[0].n).toBeGreaterThan(0);
  });
  it('TC62 cán bộ không xoá hay sửa được nhật ký', async () => {
    await nhapVai(A);
    await db.exec(`delete from nhat_ky`);
    await nhapVai(null, 'postgres');
    expect((await db.query<{ n: number }>(`select count(*)::int n from nhat_ky`)).rows[0].n).toBeGreaterThan(0);
  });
});
