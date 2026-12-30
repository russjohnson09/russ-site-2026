# Visual tests

[Playwright](https://playwright.dev/) screenshot diffs in `tests/visual/`.
Each page is captured light + dark, full page, against the production
build (`npm start`, started by the `webServer` block in
`playwright.config.ts`).

## Commands

| Command | What it does |
|---|---|
| `npm run test:visual` | Run screenshot tests locally |
| `npm run test:visual -- --update-snapshots` | Regenerate local baselines |
| `npm run test:visual:docker` | Run inside the pinned Playwright image |

## Baselines

Snapshots are stored per-platform next to the spec
(`pages.spec.ts-snapshots/*-win32.png`, `*-linux.png`) so Windows dev
machines and Linux CI can coexist. `test-results/` and
`playwright-report/` are gitignored.

## Docker

Font rasterization differs between OSes - for authoritative baselines run
in Docker (`Dockerfile.test`, pinned `mcr.microsoft.com/playwright` image):

```sh
npm run test:visual:docker                     # run tests
npm run test:visual:docker -- --update-snapshots   # regenerate linux baselines
```

Requires the Docker daemon to be running. The image builds the app with
`npm ci` + `npm run build` so results match CI, not local node_modules.

## CI

The `visual` job in `.github/workflows/ci.yml` runs this same image on
PRs and `main` pushes - `docker build` + `docker run`, no local setup.
It runs with `--update-snapshots=missing`: snapshots without a
`-linux.png` baseline are written and pass (the job commits them back
to the PR branch), while diffs against existing baselines fail. So new
pages need no manual baseline step; intentional changes to existing
pages still use the manual regen below.

Caveat: the auto-commit is authored by github-actions[bot], so the
check run GitHub queues for that new head commit needs one-time
maintainer approval (`action_required` -> "Approve and run" on the PR,
or `gh api -X POST repos/{owner}/{repo}/actions/runs/{id}/approve`).

To regenerate `-linux.png` baselines for intentionally-changed pages,
run the `CI` workflow manually (`workflow_dispatch`) with
`update-snapshots` checked: it commits the new baselines back to the
branch. (Also needed when no local Docker is available.)

On failure the job uploads `playwright-report/` (HTML report) plus
`test-results/` (raw actual/expected/diff PNGs) as a run artifact and
comments a direct download link on the PR.

A second job, `visual-diff`, is informational only (always green): it
restores `main`'s baselines, reruns the same image, and comments which
snapshots differ - i.e. exactly what the merge will change visually.
Intentional visual changes show up there even after the branch's own
baselines are regenerated.

Reports publish to GitHub Pages at
`https://russjohnson09.github.io/russ-site-2026/pr-<n>/` (`report/` for
the interactive viewer, `images/` for raw PNGs) - the PR comment embeds
the images inline and links the report. Expect ~1 min of Pages deploy
lag before links resolve. The raw artifact upload remains as a fallback.
