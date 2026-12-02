// Đổi import '@/...' thành đường dẫn tương đối trong app/ và lib/ (webpack của Next không hiểu '@/' khi thư mục gốc có dấu tiếng Việt).
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const goc = process.cwd();
const duyet = (d) => readdirSync(d).flatMap((t) => {
  const p = path.join(d, t);
  return statSync(p).isDirectory() ? duyet(p) : /\.(ts|tsx)$/.test(t) ? [p] : [];
});
let dem = 0;
for (const f of [...duyet(path.join(goc, 'app')), ...duyet(path.join(goc, 'lib'))]) {
  const s = readFileSync(f, 'utf8');
  const moi = s.replace(/from '@\/([^']+)'/g, (_, duoi) => {
    let r = path.relative(path.dirname(f), path.join(goc, duoi)).split(path.sep).join('/');
    if (!r.startsWith('.')) r = './' + r;
    return `from '${r}'`;
  });
  if (moi !== s) { writeFileSync(f, moi); dem++; }
}
console.log('Đã đổi', dem, 'tệp');
