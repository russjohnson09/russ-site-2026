# Vercel preview deploys

`.github/workflows/vercel-preview.yml` deploys a Vercel preview for every
pull request targeting `main`.

## How it works

- Triggers on `pull_request` events (`opened`, `synchronize`, `reopened`)
  where the base branch is `main`.
- Builds in CI and deploys the prebuilt output:
  `vercel pull --environment=preview` -> `vercel build` ->
  `vercel deploy --prebuilt`. The committed `.vercel/project.json` links the
  project, so no org/project ID secrets are needed.
- Assigns a stable per-PR alias via `vercel alias`:
  `russ-site-2026-pr-<number>.vercel.app` always points at the latest
  deployment for that PR.
- Posts a single comment on the PR (`**Vercel preview:** <url>`) and edits
  it in place on subsequent pushes - identified by a hidden
  `<!-- vercel-preview -->` marker. The comment shows the stable alias plus
  the unique deployment URL underneath.
- On PR close (merge or decline), a `cleanup` job removes the alias.
- A per-PR concurrency group cancels superseded runs.

## Preview URLs

Each deploy gets a unique URL
(`russ-site-2026-<hash>-<scope>.vercel.app`), so the per-deployment URL
changes on every push - but the alias
`russ-site-2026-pr-<number>.vercel.app` stays the same for the life of the
PR. Any number of PRs can have live previews at the same time. Older
deployment URLs stay live until Vercel prunes them per the project's
retention settings; closing the PR only removes the alias, not past
deployments.

## Required secret

`VERCEL_TOKEN` - a repo secret (**Settings -> Secrets and variables ->
Actions**), set via `gh secret set VERCEL_TOKEN`.

The current value is the OAuth access token from the local Vercel CLI
session (`~/AppData/Roaming/com.vercel.cli/Data/auth.json`). These tokens
expire; if the workflow fails with `login_required`, either re-run
`vercel login` locally and re-upload the refreshed token, or create a
longer-lived token at https://vercel.com/account/tokens and run
`gh secret set VERCEL_TOKEN` again.

## Testing locally

The deploy portion of the workflow can be exercised without GitHub
Actions:

```bash
npx vercel pull --yes --environment=preview
npx vercel build
npx vercel deploy --prebuilt
```

or simply `npx vercel` (builds on Vercel's servers instead). Both print a
unique preview URL - the same thing the workflow comments on the PR.

The PR-comment step uses `actions/github-script` and only runs in CI.
Running the whole workflow locally with [`act`](https://github.com/nektos/act)
is possible but requires a `GITHUB_TOKEN` and is generally not worth it -
verify the deploy with the commands above and let the first real PR
exercise the comment step.

## Bootstrap caveat

`pull_request` workflows only run once the workflow file exists on `main`.
The PR that introduces this file does not get a preview; every PR opened
(or pushed to) after it merges does.

## Firebase authorized domains

Sign-in on preview URLs only works if the domain is listed in the Firebase
Console under *Authentication -> Settings -> Authorized domains*. Add
`*.vercel.app` domains (or the specific preview hostnames) there or
sign-in fails with `auth/unauthorized-domain`. See the README for details.
