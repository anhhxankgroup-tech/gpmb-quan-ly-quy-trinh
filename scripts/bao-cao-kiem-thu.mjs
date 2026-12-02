// Chạy toàn bộ kiểm thử và lập báo cáo kiểm thử (Markdown) từ KẾT QUẢ CHẠY THẬT: docs/04-kiem-thu/bao-cao-kiem-thu.md
import { execSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

mkdirSync('docs/04-kiem-thu', { recursive: true });
const tmp = 'docs/04-kiem-thu/.ket-qua.json';
try { execSync(`npx vitest run --reporter=json --outputFile=${tmp}`, { stdio: 'ignore', env: { ...process.env, VITE_CONFIG_NATIVE_IGNORE_WARNING: 'true' } }); } catch { /* vẫn đọc kết quả để báo cáo ca hỏng */ }
const kq = JSON.parse(readFileSync(tmp, 'utf8'));
const dong = [];
for (const f of kq.testResults) {
  const tep = f.name.replace(/\/g, '/').split('/tests/')[1];
  for (const t of f.assertionResults) {
    const m = /^(TC\d+)\s+(.*)$/.exec(t.title);
    dong.push({ tep, ma: m ? m[1] : '', nd: m ? m[2] : t.title, nhom: t.ancestorTitles.join(' / '), ok: t.status === 'passed', ms: Math.round(t.duration ?? 0) });
  }
}
dong.sort((a, b) => a.ma.localeCompare(b.ma, 'en', { numeric: true }));
const dat = dong.filter((d) => d.ok).length;
const ngay = new Date().toISOString().slice(0, 10);
const md = [
  '# Báo cáo kiểm thử',
  '',
  `Ngày chạy: ${ngay}. Công cụ: Vitest ${kq.numTotalTestSuites ? '' : ''}(chạy bằng lệnh \`npm test\`). Kết quả dưới đây là kết quả chạy thật, sinh tự động bởi \`scripts/bao-cao-kiem-thu.mjs\`.`,
  '',
  `**Tổng: ${dong.length} ca, đạt ${dat}, hỏng ${dong.length - dat}, tỷ lệ đạt ${((dat / dong.length) * 100).toFixed(1)}%.**`,
  '',
  '| Mã | Nhóm | Nội dung ca kiểm thử | Tệp | Kết quả |',
  '|---|---|---|---|---|',
  ...dong.map((d) => `| ${d.ma} | ${d.nhom} | ${d.nd} | ${d.tep} | ${d.ok ? 'ĐẠT' : 'HỎNG'} |`),
  '',
].join('\n');
writeFileSync('docs/04-kiem-thu/bao-cao-kiem-thu.md', md);
writeFileSync('docs/04-kiem-thu/ket-qua-chay.json', JSON.stringify(dong, null, 1));
console.log(`Đã lập báo cáo: ${dat}/${dong.length} ca đạt`);
process.exit(dat === dong.length ? 0 : 1);
