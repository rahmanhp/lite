# Release checklist — next version

Version: **next** (set it once the scope is known; `node deploy.js preview` shows what `release` will produce).
Tick `[x]` when an item is done; write a note under an item when something needs changing.
After the release, move this file to `docs/history/RELEASE-<version>.md` and start a fresh copy for the next one.
Earlier releases: [`docs/history/`](history).

**Links**

- Production: https://litedesignsystem.vercel.app
- Figma: (link from Rahman)

---

## 1. Scope

- [ ] Every change for this version is on `dev` and listed below
  - (list the changes here)
- [ ] `KNOWN_ISSUES` in `tests/e2e/a11y.spec.ts` is empty, or each entry is agreed with Rahman

## 2. Checks on `dev`

- [ ] CI run of the last push to `dev` is green (lint, typecheck, unit tests, build, smoke e2e)
- [ ] Vercel preview of `dev` at 1440, 1024, 768 and 375px (see `TESTING.md` → Manual)
- [ ] Rahman confirms `dev` is bug-free and says to release

## 3. Release

- [ ] `CHANGELOG.md` entry written by hand, user-facing language, dated the release day
- [ ] `src/content/whats-new.ts` has the highlights of this version. `/get-started/whats-new` and What's new on Home show it on
      top, with the date from `CHANGELOG.md`
- [ ] `node deploy.js preview` shows the intended version (pass a target if not)
- [ ] `node deploy.js release "chore: release X.X.X" [X.X.X]` — run it once; if the push fails, push the
      branch yourself instead of running `release` again (a second run bumps the version again)

## 4. Staging

- [ ] `npm run checkpoint` (`dev` → `staging`)
- [ ] CI on `staging` is green, full e2e suite included; if not, fix on `dev` and run `checkpoint` again
- [ ] Rahman reviewed https://litedesignsystem-staging.vercel.app and says to go to `main`

## 5. Deploy

- [ ] `node deploy.js deploy` (or `npm run deploy`)
- [ ] `dev`, `staging` and `main` have the same content
- [ ] Vercel production deployment is READY
- [ ] "Tag releases" workflow is green and tag `vX.X.X` is on GitHub (`git ls-remote --tags origin`); if not,
      re-run the workflow from the cloud session (never ask Rahman to tag)
- [ ] Production: every route loads, sitemap shows the release date
- [ ] "IndexNow" workflow run is green (HTTP 200/202); if it did not run, dispatch it from the cloud session
      (`gh api -X POST repos/rahmanhp/lite/actions/workflows/indexnow.yml/dispatches -f ref=main`)
