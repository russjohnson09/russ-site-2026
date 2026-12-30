<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Git flow

- `main` is the only long-lived branch - always releasable.
- **Never commit to `main` unless explicitly told to.** If on `main`, check out a new feature branch before committing. If already on a feature branch, stay on it - do not create another.
- Commit and push often on the feature branch.
- Work happens on short-lived feature branches off `main`; open a PR when green.
- **All merges into `main` are squash merges** - one commit per feature, no merge bubbles.
- Delete the feature branch after the squash merge; new work starts a fresh branch off the updated `main`.
- Keep commits on the feature branch working (CI green), but don't polish them - the squash message is what `main` remembers.

## Documentation conventions

- Keep doc files **short and single-topic** - prefer many small, well-named files over few large ones.
- Group files by category in folders under `docs/`.
- `docs/README.md` is the index - update it when adding/moving docs.
- Link the project/release page for every pinned tool or extension.
- ASCII only in code and documentation - no unicode punctuation or emojis (`->` not an arrow char, `x` not a multiplication sign, `-` not an em/en dash). This includes user-facing copy in `app/` and `content/`.

## Code conventions

- Small, single-responsibility files - same rule as docs.
- Keep functions short - extract a helper when one passes ~25 lines or mixes abstraction levels.
- Delete dead code; don't comment it out.

## Project

- Personal site for the owner. Next.js 16 + React 19 + Tailwind v4, deployed to Vercel via `.github/workflows/`.
- `/` is a splash page whose copy lives in `content/*.md` (frontmatter + markdown body, parsed by `lib/markdown.tsx`). LaTeX (`$...$`, `$$...$$`) renders via KaTeX. `/resume` is the resume. `/latex-test` renders `content/latex-test.md` to verify KaTeX output.
- `public/pacman/` is a vendored Godot web export (binaries in Git LFS) - docs in `docs/pacman-updates.md`. eslint ignores it.
- `local/` is scratch/reference-only and gitignored - never commit it.
- Dependencies: prefer versions published >=7 days ago; document non-obvious pins in `docs/` (see `docs/development/dependencies.md`).
- Quality requirements follow the arc42 model (measurable scenarios, not aspirations) - see `docs/quality/goals.md`. Outstanding tasks in `docs/todo.md`.

## Content conventions

- Do not write site copy in the site owner's voice or assert their personal interests/opinions. Keep drafted content factual; the owner writes first-person content themselves.
