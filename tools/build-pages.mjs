// Builds docs/ (the GitHub Pages site) from mirror/.
// Usage: node tools/build-pages.mjs [basePath]   (default /sorrywerda)
//
// GitHub Pages serves a project site under /<repo>/, but the app requests its files
// at absolute paths (/_next/static/..., /w/..., /music/..., /photos/...). This copies
// mirror/ into docs/ with those paths prefixed by the base path.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'mirror');
const out = path.join(root, 'docs');
const base = '/' + (process.argv[2] || 'sorrywerda').replace(/^\/+|\/+$/g, '');

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

// Page HTML: drop the Cloudflare beacon (only works on the original domain), prefix asset paths.
const html = fs
  .readFileSync(path.join(src, 'sorry.raw.html'), 'utf8')
  .replace(/<script[^>]*cloudflareinsights[^>]*><\/script>/, '')
  .replaceAll('/_next/static/', `${base}/_next/static/`);
fs.writeFileSync(path.join(out, 'index.html'), html);

// Unknown paths under the site go back to the page.
fs.writeFileSync(
  path.join(out, '404.html'),
  `<!DOCTYPE html><meta charset="utf-8"><title>Redirecting</title><script>location.replace(${JSON.stringify(base + '/')})</script>\n`,
);

// Without this, Jekyll drops the _next folder.
fs.writeFileSync(path.join(out, '.nojekyll'), '');

// JS chunks: prefix the chunk loader base path and the asset URLs.
const jsRewrites = [
  ['"/_next/"', `"${base}/_next/"`],
  ['}/_next/${', `}${base}/_next/\${`],
  ['"/w/', `"${base}/w/`],
  ['"/music/', `"${base}/music/`],
  ['"/photos/', `"${base}/photos/`],
];

// GitHub Pages gzips the 3D model files, so Content-Length is the compressed size. The model
// loader treats fewer decoded bytes than that as a cut-off download, so ignore the length
// when the response is encoded.
const patches = {
  '0lu20q7ft9hmq.js': [
    [
      'let s=Number(r.headers.get("content-length"))||0;',
      'let s=r.headers.get("content-encoding")?0:Number(r.headers.get("content-length"))||0;',
    ],
  ],
};

function copyDir(from, to, rewrite) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, entry.name);
    const b = path.join(to, entry.name);
    if (entry.isDirectory()) copyDir(a, b, rewrite);
    else if (rewrite && entry.name.endsWith('.js')) {
      let code = fs.readFileSync(a, 'utf8');
      for (const [find, repl] of jsRewrites) code = code.replaceAll(find, repl);
      for (const [find, repl] of patches[entry.name] || []) {
        if (code.split(find).length !== 2) throw new Error(`Patch not found exactly once in ${entry.name}: ${find}`);
        code = code.replace(find, repl);
      }
      fs.writeFileSync(b, code);
    } else fs.copyFileSync(a, b);
  }
}

copyDir(path.join(src, 'static'), path.join(out, '_next', 'static'), true);
copyDir(path.join(src, 'w'), path.join(out, 'w'), false);
copyDir(path.join(src, 'music'), path.join(out, 'music'), false);
copyDir(path.join(src, 'photos'), path.join(out, 'photos'), false);

console.log(`Built ${path.relative(root, out)}/ for base path ${base}/`);
