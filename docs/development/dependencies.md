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

General rule: prefer dependency versions published at least 7 days ago.
