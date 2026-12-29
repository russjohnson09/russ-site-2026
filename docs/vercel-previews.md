# Vercel preview deploys

`.github/workflows/vercel-preview.yml` deploys a Vercel preview for every
pull request targeting `main`.

## How it works

- Triggers on `pull_request` events (`opened`, `synchronize`, `reopened`)
  where the base branch is `main`.
- Builds in CI and deploys the prebuilt output:
  `vercel pull --environment=preview` → `vercel build` →
  `vercel deploy --prebuilt`. The committed `.vercel/project.json` links the
  project, so no org/project ID secrets are needed.
- Posts a single comment on the PR (`**Vercel preview:** <url>`) and edits
  it in place on subsequent pushes — identified by a hidden
  `<!-- vercel-preview -->` marker.
- A per-PR concurrency group cancels superseded runs.

## Multiple previews

Each deploy gets a unique URL
(`russ-site-2026-<hash>-<scope>.vercel.app`), so any number of PRs can have
live previews at the same time. Older preview deployments stay live until
Vercel prunes them per the project's retention settings.

## Required secret

`VERCEL_TOKEN` — a repo secret (**Settings → Secrets and variables →
Actions**), set via `gh secret set VERCEL_TOKEN`.

The current value is the OAuth access token from the local Vercel CLI
session (`~/AppData/Roaming/com.vercel.cli/Data/auth.json`). These tokens
expire; if the workflow fails with `login_required`, either re-run
`vercel login` locally and re-upload the refreshed token, or create a
longer-lived token at https://vercel.com/account/tokens and run
`gh secret set VERCEL_TOKEN` again.

## Bootstrap caveat

`pull_request` workflows only run once the workflow file exists on `main`.
The PR that introduces this file does not get a preview; every PR opened
(or pushed to) after it merges does.

## Firebase authorized domains

Sign-in on preview URLs only works if the domain is listed in the Firebase
Console under *Authentication → Settings → Authorized domains*. Add
`*.vercel.app` domains (or the specific preview hostnames) there or
sign-in fails with `auth/unauthorized-domain`. See the README for details.
