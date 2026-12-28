import fs from 'node:fs';
import path from 'node:path';

const d = path.resolve('mirror/_next/static/chunks');
const extRe = /[A-Za-z0-9_\-./]+\.(?:glb|gltf|hdr|exr|ktx2|mp3|ogg|wav|mp4|webm|png|jpe?g|webp|svg|woff2?|ttf|json|wasm|bin)/g;

for (const f of fs.readdirSync(d)) {
  if (!f.endsWith('.js')) continue;
  const s = fs.readFileSync(path.join(d, f), 'utf8');
  const hits = [...new Set(s.match(extRe) || [])].filter(h => !h.includes('node_modules'));
  if (hits.length) console.log(`${f} :: ${JSON.stringify(hits)}`);
}
