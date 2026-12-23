# ideneal.github.io

Personal site, rebuilt as a small React terminal app.

## Stack

- React 19 + TypeScript
- Vite 8 for dev server and build
- Vitest for tests

## Develop

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit tests for the terminal commands
npm run build    # typecheck + production build into dist/
```

## Content

- `src/content/profile.ts`: name, bio, social links
- `src/content/posts.ts`: writing list, newest first

## Commands

Type `help` in the site to see the list. Commands live in `src/terminal/commands.ts`.

## Deploy

Pushing to `master` runs `.github/workflows/deploy.yml`, which builds the site and publishes `dist/` to GitHub Pages.
The repository's Pages source must be set to **GitHub Actions** (Settings → Pages → Build and deployment).
