# A Tiny 3D World

A mirrored page served via GitHub Pages.

## Setup for GitHub Pages

1. Push this repository to GitHub
2. In GitHub repository settings, enable GitHub Pages:
   - **Source**: Deploy from a branch
   - **Branch**: `main`
   - **Folder**: `/docs`
3. Your site will be live at `https://[username].github.io/[repo-name]/sorry`

## Local Development

```bash
node serve.mjs [port]
# Default port 3000, then open http://localhost:3000/sorry
```

## Files

- `docs/` - GitHub Pages content (served from /docs folder)
- `mirror/` - Original mirror content
- `serve.mjs` - Local development server
