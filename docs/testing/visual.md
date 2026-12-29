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
