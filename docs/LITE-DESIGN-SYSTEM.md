# Lite Design System — rename and structure plan

Status: **agreed in chat on 7 Dec 2026, not built yet.** Design comes first: the foundations below are being drawn
in Figma; the rename and code work start in a development session after Rahman approves the design.

## Why

`liteui.vercel.app` belongs to someone else, and the project is more than a component library: it is the umbrella
of the Lite ecosystem. The umbrella is now **Lite Design System**.

## Structure

```
Lite Design System            litedesignsystem.vercel.app (this repo, rahmanhp/lite)
├── Principles, Foundations   design tokens, color, type, spacing, motion, iconography, logos, accessibility, content
├── Components, Blocks        the code: React components, blocks, registry (shadcn CLI), npm packages @liteds/*
├── Tools                     palette, contrast checker, type scale, token converter, theme editor
├── Lite Icons                own site: liteicons.vercel.app (repo rahmanhp/liteicons)
└── Lite Logos                own site (repo rahmanhp/litelogos, not live yet)
```

- **Lite Design System** (short: **Lite**, "a lightweight design system") is the one name for the site and
  everything in it: principles, foundations, guidelines, components, blocks and tools. Decided 7 Dec 2026.
- **"Lite UI" is retired as a name.** It was meant as a separate app (a design builder like v0); that is no longer
  needed, so the code is simply the Components / Blocks sections of the Lite Design System site, one site, one
  name. "Lite UI" survives only in the old domain `liteuidesign.vercel.app` (redirected) and the 0.0.0 history.
- **Prefix `liteds` everywhere new**: npm scope `@liteds/*` (e.g. `@liteds/tokens`; no packages under it on npm
  as of 7 Dec 2026, create the npm org before the first publish), storage keys `liteds:`, registry names, CSS
  prefixes if any. Repo and Vercel project are both `lite`.
- Sub-brands keep the "Lite" pattern: **Lite Icons**, **Lite Logos**.
- **Lite Icons** and **Lite Logos** keep their own sites (standalone products with their own search terms, like
  Google Fonts for Material or IBM Plex for Carbon). The umbrella site has Foundations pages (*Iconography*,
  *Logos*) that explain their use in the system and link out; their sites link back to Lite Design System.
- Benchmarks seen: Material (m3.material.io + Google Fonts for icons/fonts), Carbon (carbondesignsystem.com +
  IBM Plex), Apple HIG (+ SF Symbols), Polaris, Atlassian, Fluent 2.

## Done already

| What | State |
| ---- | ----- |
| GitHub repo | renamed to `rahmanhp/lite` (via `litedesignsystem`; default branch `dev`; `dev` → `staging` → `main`). Old URLs redirect. A session's local folder may still be called `liteui`. |
| Vercel project | renamed to `lite` (via `litedesignsystem`; id `prj_OEU7Nh5qtHqBOL2izOwiuWEnFwCN`, team `rahman-haryanto`), production branch `main` |
| Domain | `litedesignsystem.vercel.app` added to the project (verified). Production still serves `liteuidesign.vercel.app` as the site URL. |
| Release | 0.0.0 (tag `v0.0.0`), coming-soon page in Bahasa Indonesia |

## Design direction (decided)

- Reference: **Fluent 2** for structure: principles → foundations (color, typography, layout, elevation, motion,
  iconography, accessibility, content) → components (each page: usage, anatomy, behavior, accessibility, do/don't).
  **Primer** for short token names, **shadcn** for code distribution (already the PRD benchmark).
- Lightweight on purpose: 3–4 principles (draft: Ringan, Jelas, Aksesibel sejak awal, Satu sumber — Figma = token
  = code), two token layers only (global → semantic, no component tokens), few variants and sizes.
- Design first: tokens and components are coded only from the Figma design Rahman approves (Figma page link still
  to come from Rahman).
- Platforms and cost: tokens serve every OS (one W3C JSON → CSS, Tailwind, Swift, Android via Style Dictionary);
  components are web/React only for now (native ports stay out of scope, PRD §8). Everything stays $0: Vercel
  Hobby (non-commercial), public npm, GitHub Actions free minutes, Figma Community.
- No public API: the registry is static JSON at `/r/<name>.json`; tools run in the browser. A small server store
  only if anonymous stats are ever wanted.

## To build (next session, after Rahman's go-ahead on the plan)

1. **Rename in code and docs**: site name, titles, OG image, JSON-LD (`Organization` / `WebSite` = Lite Design
   System), footer family links (Lite Icons, Lite Logos), README, NOTES.md, CLAUDE.md,
   DEVELOPMENT.md, TESTING.md, docs/SEO.md, docs/RELEASE-CHECKLIST.md, `.claude/launch.json`, `package.json` name.
   "Lite UI" goes away everywhere (copy, metadata, docs); the short name is "Lite". `package.json` name `liteds`.
2. **Move the domain**: `SITE.url` → `https://litedesignsystem.vercel.app` (canonical, sitemap, robots, OG, IndexNow
   workflow `SITE_URL`, e2e tests); `liteuidesign.vercel.app` becomes a 308 redirect to the new domain (Vercel
   project domain `redirect`); branch domains `litedesignsystem-dev.vercel.app` (dev) and
   `litedesignsystem-staging.vercel.app` (staging), old `liteuidesign-dev/-staging` removed or redirected; workflow
   dispatch paths `repos/rahmanhp/lite/...`.
3. **Search Console**: Rahman adds a URL-prefix property for `https://litedesignsystem.vercel.app/` (the same HTML
   file `public/google15f00b94d0e2a82c.html` verifies it if the account is the same; otherwise he sends a new file),
   submits `sitemap.xml`, and uses Change of Address from the old property if offered.
4. **PRD.md**: rename to Lite Design System (no "Lite UI"), packages `@liteds/*`, store prefix `liteds:`; features unchanged.
5. Ship as **0.0.1** (CHANGELOG entry by hand) after Rahman says to release. Check the IndexNow
   `deployment_status` trigger this time (it did not fire for 0.0.0; it was dispatched by hand).

## Decided on 7 Dec 2026 (answers to the open items)

- Lite UI: no longer a separate product or name; everything is Lite Design System.
- npm scope `@liteds/*`; storage key prefix `liteds:`; the `liteds` prefix is the default for any new name.
- Internal and short name: **Lite** (a lightweight design system); sub-brands Lite Icons and Lite Logos.

- Tagline (Bahasa Indonesia): **"Sistem desain yang ringan"**.
- Principles: **Ringan**, **Jelas**, **Aksesibel sejak awal**, **Satu sumber** (Figma = token = code).
- Branches: work only on `dev`; releases go to `staging` and `main` through `deploy`. No other branches.

## Foundations (decided 7 Dec 2026, drawn in Figma first)

Figma root file: **Lite** (`https://www.figma.com/design/VE35tJrO114xorqtjOaOwI/Lite`). It is the single source of
the design; Lite Icons and Lite Logos files use it as a library instead of keeping their own tokens.

**Identity.** Neutral base (as Lite Icons) plus one accent: **`#1955FF`** (`blue-600`). Placeholder logo until the
real one: wordmark "Lite" (Inter Semibold) after a small rounded `#1955FF` square; favicon a blue square with a
white "L".

**Color.** Primitive scales 50–950 built in OKLCH: `neutral`, `blue` (brand, 600 = `#1955FF`), `cyan` (info, its
own hue), `green` (success), `amber` (warning), `red` (danger).

| Scale | 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950 |
| ----- | -- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| neutral | FAFAFA | F2F2F2 | E8E8E8 | D4D4D4 | A3A3A3 | 737373 | 525252 | 333333 | 222222 | 141414 | 0A0A0A |
| blue | F3F7FF | DFEAFF | C2D6FF | 9BBCFF | 6C9AFF | 3F78FF | 1955FF | 0D41DA | 0833AF | 052482 | 02165A |
| cyan | ECF9FF | D2EFFC | A6E0F7 | 65CBF1 | 00AFDC | 0091B7 | 00799A | 00637E | 004E64 | 00394A | 002531 |
| green | EEFBF0 | D7F2DB | B1E5BA | 7BD38F | 3BBA63 | 009E48 | 00843B | 006C2F | 005624 | 003F18 | 00290D |
| amber | FFF5EC | FEE4CF | FBCBA3 | F4AA65 | E2840D | BD6C00 | 9F5A00 | 834900 | 683900 | 4D2900 | 331900 |
| red | FFF4F2 | FFE2DE | FFC6BE | FF9E93 | FF645A | EC2C2C | CE0015 | AA0010 | 88000A | 660005 | 450002 |

`#1955FF` is 5.55:1 on white (AA) but 3.57:1 on `#0A0A0A`, so dark mode uses `blue-400` for links, ring and accent
text; the primary button stays `blue-600` with white text (5.55:1) in both modes. Every `600` passes AA on white and
every `400` on the dark background.

Semantic tokens (light / dark): `bg` white / n-950, `surface` n-50 / n-900, `muted` n-100 / n-800, `line` n-200 /
n-800, `line-strong` n-300 / n-700, `fg` n-950 / n-50, `fg-muted` n-600 / n-400, `fg-subtle` n-500 (disabled and
placeholder only), `inverse` white / n-950, `primary` blue-600 / blue-600, `primary-hover` blue-700 / blue-500,
`primary-fg` white, `primary-subtle` blue-50 / blue-950, `link` and `ring` blue-600 / blue-400; `success`,
`warning`, `danger`, `info` = 600 / 400, each with `-subtle` = 50 / 950.

**Typography.** **Manrope** for all text (chosen over Inter on 7 Dec 2026 after a side-by-side test); mono = system
stack; weights 400, 500, 600. Line heights on the 4px grid. Lite Icons and Lite Logos move to Manrope when they adopt
Lite tokens.

| Style | Size / line height |
| ----- | ------------------ |
| display | 48/56 (mobile 36/44), tracking −0.03em |
| h1 | 36/44 (mobile 30/38), −0.02em |
| h2 · h3 · h4 | 30/38 · 24/32 · 20/28, −0.02em from 24px |
| h5 · h6 | 18/28 · 16/24 (semibold) |
| body-lg · body | 18/28 · 16/24 |
| small · caption | 14/20 · 12/16 |
| caption-sm · caption-xs | 10/12 · 8/12 (spare, only when needed) |
| code | 14/20 mono |

**Spacing** 4px base: 0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96. **Radius** `sm` 4, `md` 8 (controls), `lg` 12
(cards), `xl` 16 (dialogs), `full`. **Border** 1px; focus ring 2px `ring` + 2px offset. **Elevation** `sm` (card),
`md` (popover), `lg` (dialog); dark mode leans on borders and `surface`. **Motion** `fast` 100ms, `normal` 150ms,
`slow` 250ms; easing `out` (0.22, 1, 0.36, 1) and `in-out`; reduced motion = opacity only or instant.
**Breakpoints** `sm` 640, `md` 768, `lg` 1024, `xl` 1280. **Z-index** `dropdown`, `sticky`, `overlay`, `modal`,
`toast`.

**Tokens and Figma.** Two layers: collection *Primitives* (color scales, one mode, hidden from publishing) and
*Semantic* (modes Light and Dark); sizes live in a third collection, *Dimension* (`space/*`, `radius/*`, `border/*`,
one mode). Text styles (`Display/…`, `Heading/H1…H6`, `Body/…`, `Caption/…`, `Code/Default`) and effect styles
(`Elevation/sm|md|lg`) sit beside them; `Code/Default` uses JetBrains Mono in Figma as a stand-in for the system mono
stack. Same name everywhere: Figma `color/fg-muted` → CSS `--color-fg-muted` → Tailwind `text-fg-muted`;
each Figma variable's code syntax is set to its CSS variable. Pages: Cover, Readme, Foundations (Color, Typography,
Spacing & Layout, Radius & Elevation, Motion, Iconography, Logos), Components, Blocks, Changelog.

**Language.** Everything in Figma is written in English. The website handles languages in code (Bahasa Indonesia
and others from `src/content/`); designs are never duplicated per language.

**Site structure.** English URLs, labels from the content files: `/`, `/getting-started`, `/principles`,
`/foundations/<name>`, `/components/<name>`, `/blocks/<category>`, `/tools/<name>`, `/changelog`, `/r/<name>.json`.
Docs layout: left sidebar from 1024px, content about 720px wide, "Di halaman ini" on the right from 1280px; on
mobile the full-screen menu and bottom section bar from Lite Icons. Component pages are one page of sections:
Pratinjau, Penggunaan, Anatomi, Varian, Perilaku, Aksesibilitas, Kode, Do/Don't. Theme follows the system by default.

## Figma files and pages (decided 7 Dec 2026)

**`Lite` is the root file** for the whole ecosystem. Pages, in order: Application (design of
litedesignsystem.vercel.app), Get Started, About, Foundations, Components, Blocks, Trash (designs that are no longer
valid), Cover. Icons and Logos pages are added to `Lite`: they hold the main icon and logo sources.

- **Get Started**: how to use the root file: what's inside, using the library (modes, semantic tokens only), starting
  a new project (subscribe vs duplicating a kit, what may change), managing icons and logos and syncing them to Lite
  Icons and Lite Logos, Community files and plugins, naming and versioning, contribution (Figma first, then tokens
  and code).
- **About**: what Lite is and why it exists, mission and vision, principles, personality and tone of voice, visual
  identity, the ecosystem.
- **Foundations**: one docs-page frame per foundation (Color, Typography, Spacing, Radius, Elevation, Motion,
  Iconography, Logos, Accessibility). The frame of 16:2 (Color), as tidied by Rahman, is the reference style: header
  with Logo, About · Foundations · Components · Blocks; sidebar listing the frames; "On this page" on the right.
  Header and sidebar items link to their frames.
- **Components**: one section per component; the placeholder `Logo` component lives here.

**Other files** take only the components that fit them from `Lite`:

- **Lite Kit for Web**, **Lite Kit for iOS**, **Lite Kit for Android**, **Lite Kit for Windows**: Figma Community
  files. The iOS, Android and Windows kits are design only; coded components stay React for the web (PRD §8). No
  Linux kit (no single native style; Linux apps built on web tech use the Web kit); revisit only on demand.
- **Lite Icons** and **Lite Logos** files keep their own Application page, revamped with components from `Lite`, and
  link to the Icons and Logos pages of `Lite` for the assets. Their Community files are maintained duplicates of
  those pages.

**Order of work:** Get Started and Foundations first, then Components, Blocks, Application and Cover.

## Still to confirm with Rahman

- Weight variants of text styles: text set in Medium or Semi Bold is currently a manual override, which detaches it
  from its text style. Proposal: add `Strong` variants (e.g. `Body/Small Strong`) so every text keeps a style.
