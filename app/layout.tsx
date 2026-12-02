import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';
import { layHoSo, TEN_VAI_TRO } from '../lib/auth';
import { dangXuat } from './actions';

export const metadata: Metadata = {
  title: 'Quản lý quy trình giải phóng mặt bằng',
  description: 'Bài tập lớn Nhập môn Công nghệ phần mềm: theo dõi 15 bước bồi thường, hỗ trợ, tái định cư',
};
export const dynamic = 'force-dynamic';

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const hs = await layHoSo();
  return (
    <html lang="vi">
      <body>
        <header className="nav">
          <strong>Quản lý quy trình GPMB</strong>
          {hs && hs.vaiTro !== 'quan_tri' && <Link href="/">Dự án</Link>}
          {hs && hs.vaiTro !== 'quan_tri' && <Link href="/bao-cao">Báo cáo tuần</Link>}
          {hs?.vaiTro === 'quan_tri' && <Link href="/quan-tri">Quản trị</Link>}
          <span className="tren">
            {hs ? (
              <>
                <span>{hs.hoTen || hs.email} ({TEN_VAI_TRO[hs.vaiTro]})</span>
                <form action={dangXuat}><button className="phu" type="submit">Đăng xuất</button></form>
              </>
            ) : null}
          </span>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
