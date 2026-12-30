# Site stack

What builds and serves the static pages.

## Build

| Component | Version | Notes |
|---|---|---|
| [Next.js](https://github.com/vercel/next.js/releases) | 16.5.3 | App Router; `cacheComponents` + `partialPrefetching` in `next.config.ts`; Turbopack bundler |
| [React](https://github.com/facebook/react/releases) | 19.3.1 | Server Components; pages are fully prerendered static HTML |
| [Tailwind CSS](https://github.com/tailwindlabs/tailwindcss/releases) | 4.3.3 | via `@tailwindcss/turbopack` loader rule in `next.config.ts`; `@tailwindcss/typography` for `prose` |
| [TypeScript](https://github.com/microsoft/TypeScript/releases) | ^5 | strict mode |
| Node.js | 22 | CI (`actions/setup-node@v4` in workflows) |

All routes prerender to static HTML at build time (Cache Components /
Partial Prerendering). `fs.readFileSync` in `lib/markdown.ts` keeps
markdown reads inside the static shell - see `docs/stack/markdown.md`.

## Hosting / CI

| Component | Role | Notes |
|---|---|---|
| [Vercel](https://vercel.com/docs) | Hosts the site; serves the prerendered static output | linked via committed `.vercel/project.json` |
| `.github/workflows/ci.yml` | Lint, unit tests + 100% coverage, Docker visual tests on PRs and `main` pushes; `visual-diff` job reports diffs vs `main` on PRs | `workflow_dispatch` with `update-snapshots` regenerates `-linux.png` baselines |
| `.github/workflows/vercel-deploy.yml` | Production deploy on push to `main` | Node 22, `npm ci`, prebuilt `vercel deploy --prod` |
| `.github/workflows/vercel-preview.yml` | Preview deploy per PR, alias `russ-site-2026-pr-<n>.vercel.app` | details in `docs/vercel-previews.md` |
| Git LFS | Large binaries in `public/pacman/` | see `.gitattributes`, `docs/pacman-updates.md` |

## Backend extras (not the static site)

`app/` also contains Firebase Auth pages (`/login`, `/signup`, ...)
and the `/apps/notes` page using `firebase` (Firestore) - see
`lib/firebase.ts`, `lib/api.ts`, `lib/notes.ts`.
