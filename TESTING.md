# Testing — Lite UI

| Layer | Tool | Command | What it covers |
|---|---|---|---|
| Lint | ESLint | `npm run lint` | Next.js and React rules |
| Types | TypeScript | `npm run typecheck` | Whole project |
| Unit | Vitest | `npm test` | Release tooling, release date, sitemap/robots, "Notify me" logic |
| End-to-end | Playwright | `npm run test:e2e` | Routes, SEO tags, "Notify me" form, layout at 4 widths, accessibility (axe), desktop + mobile |
| Manual | Browser | — | Visual check (checklist below) |

CI runs lint, typecheck, unit tests, build and end-to-end tests on every push and pull request to `dev`,
`staging` and `main` (`.github/workflows/ci.yml`).

## Unit tests (Vitest)

| Category | File |
|---|---|
| Version bump from commit types, `RELEASE_AS` override | `scripts/__tests__/prebump.test.ts` |
| Release date of the `package.json` version from `CHANGELOG.md` | `src/lib/__tests__/release.test.ts` |
| Sitemap `lastModified` = release date, robots blocks previews | `src/app/__tests__/sitemap.test.ts` |
| "Notify me": email check, `liteui:` keys, repeat sign-up, honeypot, rate limit (hashed IP), no Redis | `src/lib/__tests__/notify-server.test.ts` |

```bash
npm test
npm run test:watch
```

## End-to-end tests (Playwright) — `tests/e2e`

Run against the production build in two projects: **desktop** (Chrome, 1440×900) and **mobile** (Pixel 7), with
locale `id-ID`. `/api/notify` is mocked in the form tests, so they never reach Redis.

| File | What it covers |
|---|---|
| `pages.spec.ts` | Every route: title, `lang="id"`, one H1, canonical, description, OG image, JSON-LD, no page errors; home page content and Lite family links; robots, sitemap, manifest, icon, OG image; IndexNow key file; real 404 with `noindex` |
| `notify.spec.ts` | Sign-up success, invalid email (error linked to the field), rate limit and unavailable messages; the API rejects bad input and fakes success for the honeypot |
| `layout.spec.ts` | No horizontal scroll at 1440, 1024, 768 and 375px on every route |
| `a11y.spec.ts` | axe WCAG 2.1 A/AA on every route, the form with an error and after signing up, and the 404 page |

`a11y.spec.ts` keeps a `KNOWN_ISSUES` list of violations waiting for a design decision (only with Rahman's OK).
Anything else fails the test; remove an entry once it is fixed.

```bash
npm run build
npm run test:e2e
npx playwright test --project=mobile      # one project
npx playwright test notify --headed       # one file, with a visible browser
```

In the cloud sandbox: `PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium npm run test:e2e`.

## Manual

### Coming-soon page (0.0.0)
- [ ] 1440, 1024, 768 and 375px: nothing cut off or overlapping; the five cards fill their rows (3 + 2, 2 + 2 + 1, one column)
- [ ] "Notify me" on the Vercel preview with Redis connected: a real sign-up shows the thank-you message and appears under `liteui:preview:notify`
- [ ] Keyboard: Tab reaches the email field, the button and the Lite Icons link, each with a visible focus ring
- [ ] View source: `<title>`, description, canonical, `og:*`, one `<h1>`, one `application/ld+json`
- [ ] `/sitemap.xml` lists `/` with the release date; `/robots.txt` points to it (production) or disallows all (preview)
- [ ] Share preview (OG image) in a social app after the release
