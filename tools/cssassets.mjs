import fs from 'node:fs';
import path from 'node:path';

const d = path.resolve('mirror/static/chunks');
const out = new Set();

for (const f of fs.readdirSync(d)) {
  if (!f.endsWith('.css')) continue;
  const s = fs.readFileSync(path.join(d, f), 'utf8');
  const re = /url\(\s*["']?([^)"']+)["']?\s*\)/g;
  let m;
  while ((m = re.exec(s))) out.add(m[1]);
  console.log(`\n### ${f}`);
  for (const u of out) console.log('  ' + u);
  out.clear();
}
