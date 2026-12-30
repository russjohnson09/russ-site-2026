# Git flow

- `main` is the only long-lived branch - always releasable.
- Work happens on short-lived feature branches off `main`; open a PR when green.
- **All merges into `main` are squash merges** - one commit per feature, no merge bubbles.
- Delete the feature branch after the squash merge; new work starts a fresh branch off the updated `main`.
- Keep commits on the feature branch working (CI green), but don't polish them - the squash message is what `main` remembers.
