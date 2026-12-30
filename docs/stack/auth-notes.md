# Auth and notes

Two separate backends sit behind the static shell. Both are client-side
only - the pages still prerender to static HTML.

## rust-web-api (Loco)

Routes: `/login`, `/signup`, `/forgot`, `/reset`, `/verify`, `/account`.

`lib/api.ts` wraps the REST endpoints on `api.russjohnson09.com`
(OpenAPI spec at `/api-docs/openapi.json`). Login returns a JWT stored
in `localStorage` under `rust_web_api_token`; `currentUser` sends it as
a Bearer token. Reset and verify tokens arrive in the URL fragment
(`/reset#<token>`) - `useHashToken` in `app/auth/ui.tsx` reads them
SSR-safely via `useSyncExternalStore`. Shared form bits (`AuthCard`,
`Field`, `Message`, input classes) live in the same file.

## Firebase

Route: `/apps/notes`.

`lib/firebase.ts` initializes the client SDK. The config mirrors the
Rust `note_taker` crate's defaults; `NEXT_PUBLIC_FIREBASE_*` env vars
override. `lib/notes.ts` ports that crate's data model:

- `notes/{noteId}` = `{ userId, content, createdAt, updatedAt? }`
- Field names must match `rust/firebase/note_taker/src/lib.rs` exactly -
  the Firestore security rules key on `userId`.
- `listNotes` filters by `userId` only (an `orderBy` would need a
  composite index) and sorts client-side.
- Anonymous sign-in is supported; `linkWithCredential` upgrades an
  anonymous account without changing the uid, so notes carry over.
