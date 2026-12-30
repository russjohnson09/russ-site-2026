# Required status checks

How GitHub's required checks work, and how they're configured here.

## Mechanics

- A "required status check" is a **context name** that must report a
  successful conclusion on the PR's head commit before merge. For
  GitHub Actions, the context is the **job name** (`unit`, `visual`,
  `gate`) - not the workflow name or file.
- Matching is by name only. Rename the job in the YAML and the old
  context stops reporting.
- A required context that never reports shows as
  `Expected - waiting for status` and **blocks** merging. Renames break
  merges; they don't silently open the gate.
- Conclusions that satisfy a required check: `success` and `skipped`.
  **A skipped job counts as passing** - an `if:` that excludes a job on
  PRs, or a job that no-ops, silently un-gates the merge.
- `failure`, `cancelled`, and `timed_out` block.

## Un-gating vectors (what to watch)

| Change | Effect |
|---|---|
| Rename a required job | Old context pending forever - merges blocked (fails safe, but confusing) |
| Add `if:` that skips the job | Reports `skipped` - **silently counts as passing** |
| Weaken the job's steps | Reports `success` while doing nothing |
| Edit protection settings | Removes the requirement entirely - repo settings, no code trail |
| Delete/rename the workflow file | No checks report - merges blocked |

## The fan-in gate pattern

A single job that `needs:` the real checks and fails unless every
result is `success`. Make it the only required context:

```yaml
gate:
  if: always()
  needs: [unit, visual]
  runs-on: ubuntu-latest
  steps:
    - run: |
        results='${{ toJSON(needs.*.result) }}'
        test "$(echo "$results" | jq 'all(. == "success")')" = "true"
```

- Renamed job -> `needs:` can't resolve -> workflow errors -> gate
  never reports -> blocked.
- Skipped job -> result isn't `success` -> gate fails -> blocked.
- The only un-gate vector left is editing `gate` itself - one line in
  the workflow file, visible in PR diffs.

## This repo

- Protection on `main`: PR required, `unit` + `visual` required,
  linear history, no force-push/delete. Settings ->
  Branches, or `gh api repos/russjohnson09/russ-site-2026/branches/main/protection`.
- `ci.yml` contains a `gate` fan-in job. If kept, switch the required
  contexts from `[unit, visual]` to `[gate]`:
  `gh api -X PATCH repos/russjohnson09/russ-site-2026/branches/main/protection/required_status_checks -F 'contexts[]=gate'`
- `visual-diff` is intentionally not required - informational only.
- Protection rules live in repo settings, not in the repo - drift
  isn't caught by CI. For stronger guarantees, GitHub **Rulesets**
  (Settings -> Rules) or config-as-code (Terraform github provider)
  version-control the policy itself.
