# Unit tests

[Vitest](https://vitest.dev/) + [Testing Library](https://testing-library.com/)
in a [jsdom](https://github.com/jsdom/jsdom) environment. Tests live in
`tests/unit/`, one file per unit under test, mirroring `app/` and `lib/`.

## Commands

| Command | What it does |
|---|---|
| `npm test` | Run all unit tests |
| `npm run test:coverage` | Run tests + v8 coverage report; fails below 100% |

## Coverage

`vitest.config.ts` enforces 100% statements / branches / functions / lines
over `app/` + `lib/` (`app/layout.tsx` excluded - server component shell).
Branches that are intentionally unreachable (e.g. `if (!user) return`
guards behind buttons that only render while signed in) are marked with
`/* istanbul ignore next -- reason */` rather than deleted.

## Accessibility

`tests/unit/a11y.test.tsx` runs [axe-core](https://github.com/dequelabs/axe-core)
against rendered pages via the `expectNoA11yViolations` helper in
`tests/helpers.ts`. `vitest-axe` was skipped - its only release is from 2022.

## Mocking

- `firebase/auth`, `firebase/firestore`, `@/lib/firebase`, `@/lib/notes` are
  mocked with `vi.mock` + `vi.hoisted` factories - no real network calls.
- `next/navigation` is mocked for `useRouter`; `next/link` renders as `<a>`.
- `readMarkdown` is overridden per-test via the hoisted `overrides.files`
  map in `page-markdown-variants.test.tsx` to cover frontmatter fallbacks.

`vi.mock` factories hoist above imports, so shared mock state must be
created inside `vi.hoisted` and referenced through it:

```ts
const mocks = vi.hoisted(() => ({ signOut: vi.fn(() => Promise.resolve()) }));
vi.mock("firebase/auth", () => ({ signOut: mocks.signOut }));
```

Firebase auth state is simulated by capturing the `onIdTokenChanged`
callback in the mock and invoking it inside `act()` - see the `signIn` /
`signOutListener` helpers in `page-notes.test.tsx`.
