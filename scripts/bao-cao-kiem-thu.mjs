// Chạy toàn bộ kiểm thử và lập báo cáo kiểm thử (Markdown) từ KẾT QUẢ CHẠY THẬT: docs/04-kiem-thu/bao-cao-kiem-thu.md
// Ca bị bỏ qua (ví dụ kiểm thử tích hợp khi chưa có khoá Supabase) được ghi riêng, KHÔNG tính là đạt.
import { execSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

mkdirSync('docs/04-kiem-thu', { recursive: true });
const tmp = 'docs/04-kiem-thu/.ket-qua.json';
const lenh = 'npx vitest run --reporter=json --outputFile=' + tmp;
try { execSync(lenh, { stdio: 'ignore', env: { ...process.env, VITE_CONFIG_NATIVE_IGNORE_WARNING: 'true' } }); } catch { /* vẫn đọc kết quả để báo ca hỏng */ }
const kq = JSON.parse(readFileSync(tmp, 'utf8'));
rmSync(tmp);
const dong = [];
for (const f of kq.testResults) {
  const tep = f.name.replaceAll(String.fromCharCode(92), '/').split('/tests/')[1];
  for (const t of f.assertionResults) {
    const m = /^(TC\d+)\s+(.*)$/.exec(t.title);
    dong.push({ tep, ma: m ? m[1] : '', nd: m ? m[2] : t.title, nhom: t.ancestorTitles.join(' / '), trangThai: t.status, ok: t.status === 'passed' });
  }
}
dong.sort((a, b) => a.ma.localeCompare(b.ma, 'en', { numeric: true }));
const chay = dong.filter((d) => d.trangThai !== 'skipped' && d.trangThai !== 'pending');
const bo = dong.length - chay.length;
const dat = chay.filter((d) => d.ok).length;
const ngay = new Date().toISOString().slice(0, 10);
const chu = (d) => (d.ok ? 'ĐẠT' : d.trangThai === 'failed' ? 'HỎNG' : 'CHƯA CHẠY');
const md = [
  '# Báo cáo kiểm thử',
  '',
  `Ngày chạy: ${ngay}. Công cụ: Vitest (lệnh \`npm test\`). Kết quả là kết quả chạy thật, sinh tự động bởi \`scripts/bao-cao-kiem-thu.mjs\`.`,
  '',
  `**Đã chạy ${chay.length} ca: đạt ${dat}, hỏng ${chay.length - dat}, tỷ lệ đạt ${chay.length ? ((dat / chay.length) * 100).toFixed(1) : 0}%.**` + (bo ? ` Có ${bo} ca chưa chạy (kiểm thử tích hợp cần khoá Supabase, xem README).` : ''),
  '',
  '| Mã | Nhóm | Nội dung ca kiểm thử | Tệp | Kết quả |',
  '|---|---|---|---|---|',
  ...dong.map((d) => `| ${d.ma} | ${d.nhom} | ${d.nd} | ${d.tep} | ${chu(d)} |`),
  '',
].join('\n');
writeFileSync('docs/04-kiem-thu/bao-cao-kiem-thu.md', md);
writeFileSync('docs/04-kiem-thu/ket-qua-chay.json', JSON.stringify(dong.map((d) => ({ ...d, ket: chu(d) })), null, 1));
console.log(`Đã lập báo cáo: ${dat}/${chay.length} ca đạt` + (bo ? `, ${bo} ca chưa chạy` : ''));
process.exit(dat === chay.length ? 0 : 1);
