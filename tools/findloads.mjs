import fs from 'node:fs';
import path from 'node:path';

const d = path.resolve('mirror/static/chunks');
const pats = [
  /\.load\(\s*["'`]([^"'`]+)["'`]/g,
  /loadAsync\(\s*["'`]([^"'`]+)["'`]/g,
  /fetch\(\s*["'`]([^"'`]+)["'`]/g,
  /["'`](\/[a-zA-Z0-9_\-]+\/[^"'`\s]{1,120})["'`]/g,
  /new Audio\(\s*["'`]([^"'`]+)["'`]/g,
  /src\s*[:=]\s*["'`]([^"'`]+)["'`]/g,
];

for (const f of fs.readdirSync(d)) {
  if (!f.endsWith('.js')) continue;
  const s = fs.readFileSync(path.join(d, f), 'utf8');
  for (const re of pats) {
    let m;
    re.lastIndex = 0;
    while ((m = re.exec(s))) {
      const v = m[1];
      if (!v || v.length > 140) continue;
      if (/^(\.|data:|blob:|#)/.test(v)) continue;
      if (/^\/_next\//.test(v)) continue;
      console.log(`${f}\t${re.source.slice(0, 20)}\t${v}`);
    }
  }
}
