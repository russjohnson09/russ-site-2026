<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Agent rules

Conventions that apply to humans and agents alike - git flow, code
style, doc style, quality gates, dependency pins - live in `docs/`
(index: `docs/README.md`). Read and follow them.

- **Never commit to `main` unless explicitly told to.** If on `main`,
  check out a new feature branch before committing. If already on a
  feature branch, stay on it - do not create another.
- Commit and push often on the feature branch.
- `local/` is scratch/reference-only and gitignored - never commit it.
- Do not write site copy in the site owner's voice or assert their
  personal interests/opinions. Keep drafted content factual; the owner
  writes first-person content themselves.
