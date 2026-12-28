import fs from 'node:fs';

const [,, file] = process.argv;
const s = fs.readFileSync(file, 'utf8');
const re = /"((?:[^"\\]|\\.){3,200})"|'((?:[^'\\]|\\.){3,200})'|`((?:[^`\\]|\\.){3,200})`/g;
const seen = new Set();
let m;
while ((m = re.exec(s))) {
  const v = (m[1] ?? m[2] ?? m[3]).replace(/\\n/g, '\\n');
  if (v.length < 3) continue;
  if (seen.has(v)) continue;
  seen.add(v);
  console.log(v);
}
console.error('COUNT ' + seen.size);
