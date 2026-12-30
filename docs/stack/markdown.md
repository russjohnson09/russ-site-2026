# Markdown display pipeline

How `content/*.md` becomes rendered HTML on the site.

## Flow

`content/*.md` -> `lib/markdown.tsx` (`readMarkdown` + `Markdown`
component) -> React elements inside a Server Component, styled by
`prose` classes.

## Tools

| Tool | Role | Link |
|---|---|---|
| [gray-matter](https://github.com/jonschlinkert/gray-matter) | Parses YAML frontmatter (title, links, items, banner flags) | npm `gray-matter` |
| [react-markdown](https://github.com/remarkjs/react-markdown/releases) | Markdown -> React elements; raw HTML in `.md` is ignored, not injected | `components.a` maps `/`-links to `next/link` |
| [remark-gfm](https://github.com/remarkjs/remark-gfm/releases) | GitHub-flavored markdown (tables, strikethrough, autolinks) | remark plugin |
| [remark-math](https://github.com/remarkjs/remark-math/releases) | Parses `$...$` inline and `$$...$$` display math | remark plugin |
| [rehype-katex](https://github.com/remarkjs/remark/tree/main/packages/rehype-katex) | Renders math AST -> KaTeX HTML | rehype plugin |
| [KaTeX](https://github.com/KaTeX/KaTeX/releases) | Math rendering; `katex.min.css` imported in `app/layout.tsx` | pinned `^0.16`, see `docs/development/dependencies.md` |
| [@tailwindcss/typography](https://github.com/tailwindlabs/tailwindcss-typography/releases) | `prose` classes style the output (`dark:prose-invert` in dark mode) | plugin registered in `app/globals.css` |

## Why the page stays static

`readMarkdown` uses `fs.readFileSync`, which Next.js treats as a
predictable value under `cacheComponents` - reads complete during
prerender and the output is part of the static HTML. Turbopack watches
the read files, so editing a `.md` file hot-reloads in dev.

## Test page

`/latex-test` renders `content/latex-test.md` and exists to verify
KaTeX output (inline, display, matrices, Greek letters).
