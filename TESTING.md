# Testing — Lite

| Layer | Tool | Command | What it covers |
|---|---|---|---|
| Lint | ESLint | `npm run lint` | Next.js and React rules |
| Types | TypeScript | `npm run typecheck` | Whole project |
| Unit | Vitest | `npm test` | Release tooling, release date, sitemap/robots |
| End-to-end | Playwright | `npm run test:e2e` | Routes, SEO tags, layout at 4 widths, accessibility (axe), desktop + mobile |
| Manual | Browser | — | Visual check (checklist below) |

CI runs lint, typecheck, unit tests, build and end-to-end tests on every push and pull request to `dev`,
`staging` and `main` (`.github/workflows/ci.yml`).

## Unit tests (Vitest)

| Category | File |
|---|---|
| Version bump from commit types, `RELEASE_AS` override | `scripts/__tests__/prebump.test.ts` |
| Release date of the `package.json` version from `CHANGELOG.md` | `src/lib/__tests__/release.test.ts` |
| Sitemap `lastModified` = release date, robots blocks previews | `src/app/__tests__/sitemap.test.ts` |
| Every token output is fresh (CSS, Swift, Kotlin, XAML, token names) | `scripts/__tests__/build-tokens.test.ts` |
| Web components (jsdom): `cn` merge and the actions (`actions.test.tsx`), form controls and Field wiring (`forms.test.tsx`), feedback roles (`feedback.test.tsx`), display and disclosure (`display.test.tsx`), overlays, menus and Command (`overlays.test.tsx`), advanced inputs and navigation (`navigation.test.tsx`), Data Table, Code Block and Chart (`data.test.tsx`) | `src/components/ui/__tests__/*.test.tsx` |

```bash
npm test
npm run test:watch
```

## End-to-end tests (Playwright) — `tests/e2e`

Run against the production build in two projects: **desktop** (Chrome, 1440×900) and **mobile** (Pixel 7), with
locale `en-US`.

| File | What it covers |
|---|---|
| `pages.spec.ts` | Every route: title, `lang="en"`, one H1, canonical, description, OG image, JSON-LD, no page errors; home page text (no form) and Lite ecosystem links; robots, sitemap, manifest, icon, OG image; IndexNow key file; real 404 with `noindex` |
| `layout.spec.ts` | No horizontal scroll at 1440, 1024, 768 and 375px on every route |
| `a11y.spec.ts` | axe WCAG 2.1 A/AA on every route and the 404 page |
| `preview.spec.ts` | `/preview`: every component section, `noindex`; Toggle, Field error, Checkbox, Switch, Accordion, Toast, Dialog focus and Escape, Alert Dialog, menu and Command filtering; Select, Combobox, Slider, Date Picker, Tabs, Navigation Menu and Data Table sort and selection; Page Nav open, Escape and scroll-spy; Nav Drawer open and close on a link; axe in Light and Dark on the page and on open Dialog, Alert Dialog, menu, Date Picker and Nav Drawer |

`a11y.spec.ts` keeps a `KNOWN_ISSUES` list of violations waiting for a design decision (only with Rahman's OK).
Anything else fails the test; remove an entry once it is fixed.

```bash
npm run build
npm run test:e2e
npx playwright test --project=mobile      # one project
npx playwright test pages --headed        # one file, with a visible browser
```

In the cloud sandbox: `PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium npm run test:e2e`.

## Manual

### Coming-soon page (0.0.0)
- [ ] 1440, 1024, 768 and 375px: nothing cut off or overlapping, the text sits centred in the screen height
- [ ] Keyboard: Tab reaches the Lite Icons link with a visible focus ring
- [ ] View source: `<title>`, description, canonical, `og:*`, one `<h1>`, one `application/ld+json`
- [ ] `/sitemap.xml` lists `/` with the release date; `/robots.txt` points to it (production) or disallows all (preview)
- [ ] Share preview (OG image) in a social app after the release
