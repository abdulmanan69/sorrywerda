# sorrywerda

A tiny 3D world for them.

Live at https://abdulmanan69.github.io/sorrywerda/

## GitHub Pages

The site is served from the `docs/` folder on `main`. `docs/` is generated from `mirror/`:

```bash
node tools/build-pages.mjs [basePath]
# Default base path /sorrywerda (the repo name)
```

The build prefixes the app's absolute asset paths (`/_next/static/`, `/w/`, `/music/`) with the
base path, so rerun it after changing anything in `mirror/`, or if the repo is renamed.

## Local Development

```bash
node serve.mjs [port]
# Default port 3000, then open http://localhost:3000/sorry
```

## Files

- `mirror/` - source page and assets
- `docs/` - generated GitHub Pages site
- `tools/build-pages.mjs` - builds `docs/` from `mirror/`
