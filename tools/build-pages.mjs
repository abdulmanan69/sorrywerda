// Builds docs/ (the GitHub Pages site) from mirror/.
// Usage: node tools/build-pages.mjs [basePath]   (default /sorrywerda)
//
// GitHub Pages serves a project site under /<repo>/, but the app requests its files
// at absolute paths (/_next/static/..., /w/..., /music/...). This copies mirror/ into
// docs/ with those paths prefixed by the base path.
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
// The /w/ assets are renamed .txt -> .bin: GitHub Pages gzips .txt, and the model loader
// rejects a download whose decoded size is below its Content-Length (the gzipped size).
const jsRewrites = [
  ['"/_next/"', `"${base}/_next/"`],
  ['}/_next/${', `}${base}/_next/\${`],
  [/"\/w\/([^"]+)\.txt"/g, `"${base}/w/$1.bin"`],
  ['"/music/', `"${base}/music/`],
  ['"/photos/', `"${base}/photos/`],
];

function copyDir(from, to, rewrite, rename = (name) => name) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, entry.name);
    const b = path.join(to, rename(entry.name));
    if (entry.isDirectory()) copyDir(a, b, rewrite, rename);
    else if (rewrite && entry.name.endsWith('.js')) {
      let code = fs.readFileSync(a, 'utf8');
      for (const [find, repl] of jsRewrites) code = code.replaceAll(find, repl);
      fs.writeFileSync(b, code);
    } else fs.copyFileSync(a, b);
  }
}

copyDir(path.join(src, 'static'), path.join(out, '_next', 'static'), true);
copyDir(path.join(src, 'w'), path.join(out, 'w'), false, (name) => name.replace(/\.txt$/, '.bin'));
copyDir(path.join(src, 'music'), path.join(out, 'music'), false);
copyDir(path.join(src, 'photos'), path.join(out, 'photos'), false);

console.log(`Built ${path.relative(root, out)}/ for base path ${base}/`);
