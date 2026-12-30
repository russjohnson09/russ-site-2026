# Dependency pins

Pins with non-obvious constraints. Link each package's project or release
page (see `AGENTS.md` documentation conventions).

| Package | Pinned | Why |
|---|---|---|
| [katex](https://github.com/KaTeX/KaTeX/releases) | `0.16.47` | `rehype-katex@7` and `micromark-extension-math` require `^0.16` - dedupes to one copy. `0.18.11` is deprecated upstream; advisory fix needs `>=0.18.2` (see `docs/todo.md`). |
| [react-markdown](https://github.com/remarkjs/react-markdown/releases) | `10.1.0` | Renders markdown to React elements - no `dangerouslySetInnerHTML`; raw HTML in `.md` is ignored. |
| [remark-math](https://github.com/remarkjs/remark-math/releases) | `6.0.0` | `$...$` / `$$...$$` math support; pairs with `rehype-katex`. |
| [rehype-katex](https://github.com/remarkjs/remark/tree/main/packages/rehype-katex) | `7.0.1` | Constrains katex as above. |
| [remark-gfm](https://github.com/remarkjs/remark-gfm/releases) | `4.0.1` | GFM tables/strikethrough/autolinks in content files. |
| [vitest](https://github.com/vitest-dev/vitest/releases) | `5.1.2` | Unit test runner; v5 peer range requires `@types/node ^22` (bumped from `^20` to `^22.20.8`, CI already runs Node 22). |
| [@playwright/test](https://github.com/microsoft/playwright/releases) | `1.66.1` | Visual tests; version must match the `Dockerfile.test` base image tag. |
| [axe-core](https://github.com/dequelabs/axe-core/releases) | `4.14.1` | a11y checks run directly - `vitest-axe` skipped (only release is from 2022). |
| [@testing-library/react](https://github.com/testing-library/react-testing-library/releases) | `16.3.3` | React 19-compatible RTL. |

General rule: prefer dependency versions published at least 7 days ago.
