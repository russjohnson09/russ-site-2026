# Adding tests

Where new code gets coverage.

| Change | Tests to add |
|---|---|
| New page in `app/` | Unit test in `tests/unit/` mirroring the page, plus a `PAGES` entry in `tests/visual/pages.spec.ts` (light + dark snapshots come free) |
| New function in `lib/` | Unit test in `tests/unit/`, one file per unit under test |
| New interactive UI | Testing Library assertions - fire real events, assert on rendered output and mock calls |

## Rules of thumb

- 100% coverage is the gate (`npm run test:coverage`) - cover new
  branches or mark intentionally unreachable ones with
  `/* istanbul ignore next -- reason */`.
- Rendered pages get an axe check via `expectNoA11yViolations`
  (`tests/helpers.ts`) - add one when introducing a new rendered tree.
- Mock at module boundaries (`vi.mock`), never the unit under test -
  patterns in `docs/testing/unit.md`.
- Visual baselines: local `--update-snapshots` produces `-win32.png`;
  authoritative `-linux.png` baselines come from
  `npm run test:visual:docker` - see `docs/testing/visual.md`.
