import fs from 'node:fs';
import path from 'node:path';

const chunkDir = path.resolve('mirror/static/chunks');
const files = fs.readdirSync(chunkDir).filter(f => f.endsWith('.js'));
const found = new Map(); // string -> Set(file)

for (const f of files) {
  const src = fs.readFileSync(path.join(chunkDir, f), 'utf8');
  // all quoted strings
  const re = /"((?:[^"\\]|\\.){2,300})"|'((?:[^'\\]|\\.){2,300})'|`((?:[^`\\]|\\.){2,300})`/g;
  let m;
  while ((m = re.exec(src))) {
    const s = (m[1] ?? m[2] ?? m[3]);
    if (!s) continue;
    const interesting =
      /\.(glb|gltf|hdr|exr|ktx2|mp3|ogg|wav|mp4|webm|webp|png|jpe?g|svg|woff2?|ttf|json|wasm|bin|basis|avif)(\?|$)/i.test(s) ||
      /\/api\/|\/_next\/|https?:\/\//.test(s) ||
      /^(static|assets|models|sounds|audio|images|img|textures|fonts)\//.test(s);
    if (interesting) {
      if (!found.has(s)) found.set(s, new Set());
      found.get(s).add(f);
    }
  }
}

const out = [...found.entries()].sort((a, b) => a[0].localeCompare(b[0]));
for (const [s, fs_] of out) console.log(`${s}\t[${[...fs_].join(',')}]`);
console.error(`\nTOTAL: ${out.length}`);
