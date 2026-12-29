# Markdown display pipeline

How `content/*.md` becomes rendered HTML on the site.

## Flow

`content/*.md` -> `lib/markdown.ts` (`readMarkdown`) ->
`dangerouslySetInnerHTML` inside a React Server Component, styled by
`prose` classes.

## Tools

| Tool | Role | Link |
|---|---|---|
| [gray-matter](https://github.com/jonschlinkert/gray-matter) | Parses YAML frontmatter (title, links, items, banner flags) | releases: npm `gray-matter` |
| [marked](https://github.com/markedjs/marked/releases) | Markdown body -> HTML (synchronous `marked.parse`) | pinned, see `docs/development/dependencies.md` |
| [marked-katex-extension](https://github.com/UziTech/marked-katex-extension/releases) | `$...$` inline and `$$...$$` display math -> KaTeX HTML | pinned, see dependencies doc |
| [KaTeX](https://github.com/KaTeX/KaTeX/releases) | Renders the math markup; `katex.min.css` imported in `app/layout.tsx` | pinned `<0.19`, see dependencies doc |
| [@tailwindcss/typography](https://github.com/tailwindlabs/tailwindcss-typography/releases) | `prose` classes style the emitted HTML (`dark:prose-invert` in dark mode) | plugin registered in `app/globals.css` |

## Why the page stays static

`readMarkdown` uses `fs.readFileSync`, which Next.js treats as a
predictable value under `cacheComponents` - reads complete during
prerender and the output is part of the static HTML. Turbopack watches
the read files, so editing a `.md` file hot-reloads in dev.

## Test page

`/latex-test` renders `content/latex-test.md` and exists to verify
KaTeX output (inline, display, matrices, Greek letters).
