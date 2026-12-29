# Updating the pacman export

`/pacman` serves a Godot web export committed under `public/pacman/`
(large binaries in Git LFS - see `.gitattributes`). The game is built in a
separate project; this repo only hosts the exported artifacts.

## How updates work today

Export the game in the other project, copy the output into
`public/pacman/`, commit, push. The preview workflow deploys it.

## Future: let the game project update it directly

The build project could push updates itself with a credential. Two ways
to hand it access, in order of preference:

### Option A - push to this repo (preferred)

Give the game project's CI a credential that can push here:

- a fine-grained PAT or GitHub App token scoped to this repo, or
- a deploy key with write access (**Settings -> Deploy keys**)

Its pipeline would export the web build, clone this repo, copy files into
`public/pacman/`, commit to a branch, and open a PR (or push to `main`
directly). The normal preview workflow then handles the deploy, and git
keeps a record of which export version is live. LFS dedup means unchanged
binaries aren't re-uploaded.

### Option B - trigger this repo's workflow

The game project publishes its export as a release/artifact, then calls
`repository_dispatch` (or `workflow_dispatch`) on this repo. A workflow
here downloads the artifact and commits it to `public/pacman/`. Keeps
all Vercel/git credentials in this repo - the game project only needs a
token that can fire the dispatch event.

### Option C - deploy to Vercel directly

Give the game project a `VERCEL_TOKEN` plus the org/project IDs (already
in `.vercel/project.json`: `team_IIBRyf4U0zObVp7TDtMmEiKD` /
`prj_4S3vRo36IiI04jN1Q6Ld09HyKXQe`). Its CI runs `vercel deploy`
against this project. Vercel dedups uploads by file digest, so only
changed files transfer - a rebuilt `index.pck` would be the only upload.

Caveats: a personal Vercel token is **account-scoped**, not limited to
this project, so it grants broader access than a repo-scoped key. It also
bypasses git - the repo's `public/pacman/` would drift stale relative to
what's deployed, and this repo's squash-merge history wouldn't record
which export version went live.

## Notes

- Whichever path is chosen, keep `index.html` re-export edits in mind:
  the export must include `<base href='/pacman/'>` in `<head>` -
  otherwise relative asset URLs (`index.js`, `.pck`, `.wasm`) resolve
  against the site root when the page is reached via `/pacman` (no
  trailing slash) and 404.
- File size bookkeeping in `index.html`'s `GODOT_CONFIG.fileSizes` must
  match the exported binaries.
