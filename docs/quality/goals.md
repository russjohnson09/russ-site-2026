# Quality goals

Modelled on the [arc42 quality model](https://quality.arc42.org/):
every goal is a measurable requirement, not an aspiration. Tags are
arc42's dimension names.

| Quality | Tag | Requirement | Verified by |
|---|---|---|---|
| Build correctness | #reliable | `npm run build` green; every route prerenders static (all `o` markers) | `npm run build` |
| Lint cleanliness | #maintainable | `npm run lint` reports 0 problems | `npm run lint` |
| Content separation | #maintainable | page copy lives in `content/*.md`, not hardcoded in `app/` | code review |
| ASCII compliance | #maintainable | no non-ASCII characters in `app/`, `lib/`, `content/`, `docs/` | `grep -rPn '[^\x00-\x7F]'` |
| Understandability | #maintainable | functions ~<25 lines; `docs/README.md` index current | code review |
| Dependency hygiene | #reliable | deps pinned to versions published >=7 days before install; non-obvious pins documented | `docs/development/dependencies.md` review |
| Test coverage | #reliable | 100% statements/branches/functions/lines over `app/` + `lib/`; unreachable branches marked with istanbul ignore | `npm run test:coverage` |
| Accessibility | #usable | axe reports 0 violations on rendered pages | `npm test` (`tests/unit/a11y.test.tsx`) |
| Visual stability | #reliable | screenshot diffs pass in the pinned Playwright Docker image | `npm run test:visual:docker` |

## Writing new quality requirements

Use arc42's scenario form: **context + stimulus -> observable response +
acceptance criterion**. Vague ("the site should be fast") is rejected;
measurable ("every route prerenders to static HTML at build time") is
accepted.
