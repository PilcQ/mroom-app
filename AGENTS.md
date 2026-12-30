# AGENTS.md

## Common rules (same in every PilcQ repo)

- Do not read the whole repository. Start with the files under "What to read first" and read more only when the task needs it.
- Search large files before reading them, and read only the relevant part.
- For bugs, find the cause first: read the failing code and every caller. For security reviews, read all related code.
- Make the smallest change that solves the task. No unrelated refactoring or new dependencies without asking.
- Run the tests before saying a change works. Say what you could not run.
- The repo is public: never commit secrets, private keys, tokens or personal data.
- Work on a branch and open a pull request. Do not push to `main`, tag or release without permission.
- Update `README.md` when behaviour, setup or files change.

## What to read first

M Room phone web app, with a Supabase edge function.

1. `README.md`
2. `app/app.js`
3. `app/index.html`
4. `supabase/functions/mroom/handler.mjs`
5. `tools/build.mjs`

## Where things are

- Favourites: `app/favorites.js`; settings: `app/config.js`; offline: `app/sw.js`
- Tests and fixtures: `test/`

## Test

```bash
npm test
npm run build
```

## Do not break

- Releases run from Actions with a version input, with notes in `.github/release-notes/`.
- A merge to `main` publishes the site (`.github/workflows/pages.yml`).
