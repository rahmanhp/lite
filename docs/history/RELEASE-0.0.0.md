# Release checklist — 0.0.0

Version: **0.0.0**, the starting release (Phase 0: coming-soon page). Released 6 December 2026.

**Links**

- Production: https://liteuidesign.vercel.app

---

## 1. Scope

- [x] Every change for this version is on `dev` and listed below
  - Project setup from the Calcsss standard (scripts, husky + commitlint, release tooling, CI, Tag releases, IndexNow)
  - Coming-soon page at `/` (Bahasa Indonesia, dark only), SEO (metadata, JSON-LD, sitemap, robots, OG image, manifest)
  - "Notify me" form dropped at Rahman's request: the page is text only
- [x] `KNOWN_ISSUES` in `tests/e2e/a11y.spec.ts` is empty

## 2. Checks on `dev`

- [x] CI is green on the latest `dev` push (check job and e2e job)
- [x] In the cloud session: lint, typecheck, unit tests, build, e2e
- [x] Checked at 1440, 768 and 375px
- [x] Rahman said to work through to the release

## 3. Release

- [x] `CHANGELOG.md` entry written by hand
- [x] Release commit `chore(release): 0.0.0` made by hand as an empty commit (the version doesn't change, so
      `commit-and-tag-version` has nothing to commit; see DEVELOPMENT.md)

## 4. Deploy

- [x] `npm run deploy`: `dev`, `staging` and `main` have the same content
- [x] Vercel production deployment READY at https://liteuidesign.vercel.app
- [x] "Tag releases" workflow green, tag `v0.0.0` on GitHub
- [x] "IndexNow" run green (dispatched by hand: the `deployment_status` trigger did not fire for this first deploy)
- [x] After the release: Google Search Console HTML file deployed (`public/google15f00b94d0e2a82c.html`), no version bump
