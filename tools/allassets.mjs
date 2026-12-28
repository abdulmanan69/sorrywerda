import fs from 'node:fs';
import path from 'node:path';

const d = path.resolve('mirror/static/chunks');
const out = new Set();

for (const f of fs.readdirSync(d)) {
  if (!f.endsWith('.js')) continue;
  const s = fs.readFileSync(path.join(d, f), 'utf8');
  // any string literal that looks like a site path
  const re = /["'`](\/[A-Za-z0-9_\-][A-Za-z0-9_\-.\\/]*\.(?:txt|png|jpg|jpeg|webp|avif|svg|gif|mp3|ogg|wav|mp4|webm|json|glb|gltf|hdr|exr|ktx2|woff2?|ttf|wasm|bin)(?:\?[^"'`]*)?)["'`]/g;
  let m;
  while ((m = re.exec(s))) out.add(m[1]);
}

const sorted = [...out].sort();
for (const v of sorted) console.log(v);
console.error('TOTAL ' + sorted.length);
