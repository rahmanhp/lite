# Testing — Lite

| Layer | Tool | Command | What it covers |
|---|---|---|---|
| Lint | ESLint | `npm run lint` | Next.js and React rules |
| Types | TypeScript | `npm run typecheck` | Whole project |
| Unit | Vitest | `npm test` | Release tooling, release date, sitemap/robots |
| End-to-end | Playwright | `npm run test:e2e` | Routes, SEO tags, layout at 4 widths, accessibility (axe), desktop + mobile |
| Manual | Browser | — | Visual check (checklist below) |

Checks run in the cloud session (sandbox), not in GitHub Actions: lint, typecheck, unit tests, build and the full
Playwright suite run there before every push to `dev` and before every release. CI (`.github/workflows/ci.yml`)
starts on no push or pull request; it stays as a backup that runs everything, e2e included, by hand (Actions → CI →
Run workflow).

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
| `figma-plugins.spec.ts` | Each of the nine Figma plugin windows (360 × 640) opens with no errors, uses Manrope, switches to Dark and passes axe |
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
