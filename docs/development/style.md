# Code style

- Small, single-responsibility files.
- Keep functions short - extract a helper when one passes ~25 lines or
  mixes abstraction levels.
- Delete dead code; don't comment it out.
- Page copy lives in `content/*.md`, not hardcoded in `app/`.
- ASCII only in `app/`, `lib/`, `content/`, and `docs/` - no unicode
  punctuation or emojis (`->` not an arrow char, `x` not a
  multiplication sign, `-` not an em/en dash). Verified by
  `grep -rPn '[^\x00-\x7F]'` - see `docs/quality/goals.md`.
