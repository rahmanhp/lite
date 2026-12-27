# Testing — Lite

| Layer | Tool | Command | What it covers |
|---|---|---|---|
| Lint | ESLint | `npm run lint` | Next.js and React rules |
| Types | TypeScript | `npm run typecheck` | Whole project |
| Unit | Vitest | `npm test` | Release tooling, release date, sitemap/robots |
| End-to-end | Playwright | `npm run test:e2e` | Routes, SEO tags, layout at 4 widths, accessibility (axe), desktop + mobile |
| Manual | Browser | — | Visual check (checklist below) |

E2e runs in GitHub Actions (`.github/workflows/ci.yml`), next to lint, typecheck, unit tests and build:

| When | E2e tests |
| ---- | --------- |
| Push to `dev` | The smoke set, tests tagged `@smoke` (`npm run test:e2e:smoke`) |
| Push to `staging` | The full suite, split over 12 machines; it must be green before `main` is updated |
| By hand (Actions → CI → Run workflow) | The full suite the same way, on any branch |

Pushes that change only `*.md` files (except `CHANGELOG.md`) or `docs/` start no run. The smoke set covers one route
per kind of page (`SMOKE_ROUTES` in `tests/e2e/helpers.ts`) and the main flows; keep it small. In the cloud session run
only the specs a change touches. When Actions can't run (billing or quota), run the smoke set there before a push to
`dev` and the full suite before `checkpoint`.

## Unit tests (Vitest)

| Category | File |
|---|---|
| Version bump from commit types, `RELEASE_AS` override | `scripts/__tests__/prebump.test.ts` |
| Release date of the `package.json` version from `CHANGELOG.md` | `src/lib/__tests__/release.test.ts` |
| Sitemap `lastModified` = release date (only `/` on production, ready docs pages elsewhere), robots blocks previews | `src/app/__tests__/sitemap.test.ts` |
| Docs nav: registry, `ready` flags and MDX files agree; links, labels, pager, headings; production gate | `src/lib/__tests__/docs-nav.test.ts` |
| Blocks (jsdom): every block in the registry has its file and frame header, renders, and the adaptive block shows its detail view with a link back | `src/components/blocks/__tests__/blocks.test.tsx` |
| Tools logic: hex, WCAG contrast and levels, OKLCH scale (base = 600, darker each step), nearest passing Lite color, semantic colors per mode, type scale on the 4px grid, token conversion (aliases, formats, Style Dictionary, bad input) | `src/lib/tools/__tests__/tools.test.ts` |
| Docs blocks (jsdom): Steps numbering, Callout as a note, code block header, labeled live preview stages, Do and Don't, card links only to pages that exist, foundation samples (no nested paragraphs, icon grid labeled, material stage decorative) | `src/components/docs/__tests__/docs.test.tsx` |
| Site shell (jsdom): coming-soon page, docs sidebar filter and `/`, theme toggle | `src/components/site/__tests__/site.test.tsx` |
| Build-time code highlighting: Lite token variables, text kept, supported languages | `src/lib/__tests__/highlight.test.tsx` |
| Figma plugins: generated `code.js` and `ui.html` are fresh, manifests (Lite name, no network), Theme Designer, Token export formats, contrast levels, spacing scale, renamer rules, variant names, Indonesian content | `figma-plugins/__tests__/plugins.test.ts` |
| Every token output is fresh (CSS, Swift, Kotlin, XAML, token names) | `scripts/__tests__/build-tokens.test.ts` |
| Vue package: same exports, shared code and block markup as React (`tests/parity`) | `packages/vue/__tests__/parity.test.ts` |
| Svelte package: the same checks | `packages/svelte/__tests__/parity.test.ts` |
| Astro package: same exports, shared code and block markup as React, and every example renders | `packages/astro/__tests__/*.test.ts` |
| Angular package: same exports, shared code and block markup as React (`tests/parity`) | `packages/angular/__tests__/parity.test.ts` |
| React Native package: every demo and block on iOS and Android, in Light and Dark, with each control pressed. Not part of `npm test`: run `npx jest` in `packages/react-native/gallery` | `packages/react-native/__tests__/*.test.tsx` |
| Every framework has an example for each Web component | `src/lib/__tests__/frameworks.test.ts` |
| Web components (jsdom): `cn` merge and the actions (`actions.test.tsx`), form controls, Field wiring and Calendar month and year dropdowns (`forms.test.tsx`), feedback roles (`feedback.test.tsx`), display and disclosure (`display.test.tsx`), overlays, menus and Command (`overlays.test.tsx`), advanced inputs and navigation (`navigation.test.tsx`), Data Table, Code Block and Chart (`data.test.tsx`) | `src/components/ui/__tests__/*.test.tsx` |

```bash
npm test
npm run test:watch
```

## End-to-end tests (Playwright) — `tests/e2e`

Run against the production build in two projects: **desktop** (Chrome, 1440×900) and **mobile** (Pixel 7), with
locale `en-US`.

| File | What it covers |
|---|---|
| `pages.spec.ts` | Every route: title, `lang="en"`, one H1, canonical, description, OG image, JSON-LD, no page errors; the full Home (hero, Lite Icons link, footer, Get started link); robots, sitemap, manifest, icon, OG image; IndexNow key file; real 404 with `noindex` |
| `site.spec.ts` | Section redirect, 404 for a page not ready, breadcrumb, current page in the sidebar (drawer on mobile) and On this page; ⌘K and button search, section results that open at the heading; heading link icons and highlighted code; theme switch remembered after reload; keyboard hints only with a keyboard (none on phones, ⌘ or Ctrl by OS) |
| `layout.spec.ts` | No horizontal scroll at 1440, 1024, 768 and 375px on every route |
| `a11y.spec.ts` | axe WCAG 2.1 A/AA on every route and the 404 page; open search, Nav Drawer and Dark theme at 768px |
| `figma-plugins.spec.ts` | Each of the nine Figma plugin windows (360 × 640) opens with no errors, uses Lite Sans, switches to Dark and passes axe |
| `blocks.spec.ts` | Block frame: preview, Code tab with the block's own self-contained file, copy button in the header; the adaptive block shows list only at 375 and list with detail at 768 |
| `tools.spec.ts` | Palette generator (error, base as 600, kept after reload, export menu), Contrast checker (ratio, fix a failing pair, swap), Type scale (base and ratio), Token converter (formats, bad JSON), Theme editor (new primary in the preview, Dark preview) |
| `resources.spec.ts` | Changelog built from `CHANGELOG.md` with the newest release marked Latest; Figma kits say "Coming soon to Figma Community" with no Figma link; Lite Icons links to its live site |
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

### Site (previews: Home and docs)
- [ ] 1440, 1024, 768 and 375px in Light and Dark: header switches to compact below 1024, sidebar becomes the menu drawer, nothing cut off
- [ ] Theme button overrides the system and survives reload with no flash
- [ ] ⌘K and `/` open search and Find a page; Escape closes; links to pages not ready never appear
- [ ] Production build (`VERCEL_ENV=production`): `/` is coming soon, `/get-started` and docs pages are 404

### Coming-soon page (0.0.0, production)
- [ ] 1440, 1024, 768 and 375px: nothing cut off or overlapping, the text sits centred in the screen height
- [ ] Keyboard: Tab reaches the Lite Icons link with a visible focus ring
- [ ] View source: `<title>`, description, canonical, `og:*`, one `<h1>`, one `application/ld+json`
- [ ] `/sitemap.xml` lists `/` with the release date; `/robots.txt` points to it (production) or disallows all (preview)
- [ ] Share preview (OG image) in a social app after the release
