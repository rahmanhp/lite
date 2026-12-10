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

---

# Re-release — 0.0.0 (10 December 2026)

Released again as **0.0.0** through "Reset version" (DEVELOPMENT.md), at Rahman's request, instead of shipping 0.0.1.
The tag `v0.0.0` moves from the old release commit to the new one.

**Links**

- Production: https://litedesignsystem.vercel.app
- Figma: https://www.figma.com/design/VE35tJrO114xorqtjOaOwI/Lite

## 1. Scope

- [x] Every change for this version is on `dev` and listed below
  - Rename to Lite Design System and the new domain `litedesignsystem.vercel.app` (old domain removed, not redirected)
  - Every foundation from the Lite Figma file as tokens (Display Hero/Section/CTA per breakpoint, materials with
    blur, Platform values, JetBrains Mono for code), plus SwiftUI, Compose and WinUI outputs in `native/`
  - Lite logo (Auto) in the header and 404, favicon (Auto mark), Apple icon, manifest PNGs, new share image
  - Hero in Display/Hero with the Figma Application Home copy; site copy in English only (`src/content/en.ts`)
- [x] `KNOWN_ISSUES` in `tests/e2e/a11y.spec.ts` is empty

## 2. Checks on `dev`

- [x] CI is green on the latest `dev` push (check job and e2e job)
- [x] In the cloud session: lint, typecheck, unit tests, build, e2e
- [x] Checked at 1440, 1024, 768 and 375px, Light and Dark
- [x] Rahman said to release

## 3. Release

- [x] `CHANGELOG.md` 0.0.0 entry rewritten by hand, dated 10 December 2026
- [x] Release commit `chore(release): 0.0.0` made by hand as an empty commit
- [x] Release commit `chore(release): 0.0.0` made again after the `tag.yml` changes (the first one, `263a1be`, came
      before them, and GitHub refuses a workflow token that tags a commit whose workflow files differ from `dev`)
- [x] Tag `v0.0.0` moved to the new release commit `368c59c` by the "Tag releases" workflow's `retag` input (the
      GitHub API refuses tag writes from cloud sessions; Rahman approved adding `retag`)

## 4. Deploy

- [x] `npm run deploy`: `dev`, `staging` and `main` are the same commit (`5677fed`)
- [x] Vercel production deployment READY at https://litedesignsystem.vercel.app (English title, `lang="en"`)
- [x] "Tag releases" workflow green on the `main` push, tag `v0.0.0` on `368c59c`
- [x] Production: home, icons, manifest, share image and robots load, an unknown URL is a 404, sitemap shows 2026-12-10
- [x] "IndexNow" run green (dispatched by hand again: the `deployment_status` trigger did not fire)
