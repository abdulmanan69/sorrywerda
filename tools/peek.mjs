import fs from 'node:fs';
import path from 'node:path';

const [,, file, pattern, ctx = '200'] = process.argv;
const s = fs.readFileSync(file, 'utf8');
const re = new RegExp(pattern, 'g');
let m, n = 0;
while ((m = re.exec(s)) && n < 40) {
  const a = Math.max(0, m.index - Number(ctx));
  console.log(`--- @${m.index} ---`);
  console.log(s.slice(a, m.index + Number(ctx)));
  n++;
}
console.log(`\n[${n} matches]`);
