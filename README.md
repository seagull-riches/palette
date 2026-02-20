# Palette Lab

Scaffold for an online palette app with automatic deployment to GitHub Pages.

## Tech stack

- Vite (Vanilla JavaScript)
- GitHub Actions Pages deploy workflow

## Local development

1. Install dependencies:

```bash
npm install
```

2. Start dev server:

```bash
npm run dev
```

3. Build production bundle:

```bash
npm run build
```

## GitHub Pages deployment

This repository includes `.github/workflows/deploy-pages.yml`.

Deployment flow:

1. Push to `main`
2. GitHub Action builds with Vite and deploys `dist/` to Pages
3. In repository settings, set Pages source to `GitHub Actions`

`vite.config.js` automatically sets `base` during GitHub Actions, so the app works under:

- `https://<user>.github.io/<repo>/`

