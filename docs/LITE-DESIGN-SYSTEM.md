# Lite Design System — rename and structure plan

Status (8 Dec 2026): **design drawn in Figma; rename, new domain and the token pipeline built on `dev`**, waiting for
Rahman's review. Update (10 Dec 2026): it ships as a re-released **0.0.0** (not 0.0.1) through "Reset version" in
DEVELOPMENT.md, with the Lite logo, English copy and every token synced from the Lite Figma file.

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
  name. "Lite UI" survives only in the 0.0.0 history; the old domain `liteuidesign.vercel.app` was removed on purpose (9 Dec 2026).
- **Prefix `liteds` everywhere new**: npm scope `@liteds/*` (e.g. `@liteds/tokens`; the npm org `@liteds` exists
  since 9 Dec 2026, no packages published yet), storage keys `liteds:`, registry names, CSS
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
| Domain | `litedesignsystem.vercel.app` added to the project (verified). It is the only domain. |
| Release | 0.0.0 (tag `v0.0.0`), the full release on 18 Dec 2026: the full site (Home, docs, tools), the `@liteds` packages on npm and the registry, together with Lite Icons and Lite Logos 0.0.0. Earlier 0.0.0 coming-soon pages: `docs/history/RELEASE-0.0.0.md`. |
| Rename in code and docs (`dev`, 8 Dec 2026) | Site name "Lite Design System" (short "Lite"), tagline "Sistem desain yang ringan", `SITE.url` = `https://litedesignsystem.vercel.app`, JSON-LD, manifest, OG image (Manrope, Light), favicon (blue square, white "L"), footer, e2e tests, IndexNow `SITE_URL`, `package.json` name `liteds`, README, NOTES, CLAUDE, DEVELOPMENT, TESTING, PRD, docs/SEO, docs/RELEASE-CHECKLIST. |
| Old domain (`dev`) | Removed on purpose by Rahman (9 Dec 2026): `liteuidesign.vercel.app` is no longer attached and is not redirected (the `vercel.json` redirect was dropped). `litedesignsystem.vercel.app` is the only domain. Branch domains `litedesignsystem-dev` / `-staging` are set. |
| Token pipeline (`dev`) | `tokens/*.json` (W3C: primitives, semantic Light/Dark with materials, dimension, typography with Display Hero/Section/CTA per breakpoint, elevation with material blur, motion, platform) → `npm run tokens` → `src/styles/tokens.css` and native outputs in `native/` (SwiftUI, Compose, WinUI). Values are the Lite Figma file's (`Primitives`, `Semantic`, `Dimension`, `Platform`, text and effect styles); code text uses JetBrains Mono. The coming-soon page uses them with Light and Dark following the system; Manrope replaces Inter. |
| Web components (`dev`, Phase 3) | Built in waves from the `Components / Web / <Name>` frames into `src/components/ui/` (cva variants, `cn` = tailwind-merge that knows the Lite token names, Radix only for interactive parts). Wave 1 (10 Dec 2026): Button, Icon Button, Link, Toggle, Toggle Group, Button Group. Wave 2 (10 Dec 2026): Label, Field, Input, Textarea, Checkbox, Radio Group, Switch; Alert, Badge, Progress, Spinner, Skeleton, Empty State, Toast; Card, Avatar, Separator, Kbd, Accordion, Collapsible, Aspect Ratio, Scroll Area, Resizable (`react-resizable-panels`). Wave 3 (10 Dec 2026): Dialog, Alert Dialog, Sheet, Popover, Tooltip, Hover Card; Dropdown Menu, Context Menu, Command (`cmdk`). Wave 4 (10 Dec 2026): Select, Combobox, Slider, Input OTP (`input-otp`), Calendar and Date Picker (`react-day-picker`), File Upload; Tabs, Breadcrumb, Pagination, Navigation Menu, Stepper, Sidebar. Docs navigation (10 Dec 2026): Page Nav (`Site / Page Nav`: "On this page" with scroll-spy; inline list above 1024px, a card floating at the bottom of the viewport up to and including 1024px that opens upward and closes on scroll, Escape, a tap outside or a pick) and Nav Drawer (the docs sidebar as a left drawer under the 64px header up to 1024px: modal, scroll lock, closes on Escape, a tap outside, a link or widening past 1024px). The `wide` variant in `globals.css` is the 1024px edge. Wave 5 (10 Dec 2026): Table, Data Table (search, sort, row selection, paging), Code Block (copy button), Chart (Bar and Line in SVG, no chart library; a hidden table gives screen readers the numbers). Placeholder text shown as real text (Select, Date Picker) uses `fg-muted`, since `fg-subtle` fails contrast in Dark. Modals and sheets sit on `bg-material-scrim` with no blur; Popover, menus and Command are solid `bg` with Elevation/md (`overlay-styles.ts`). Blur (Material/Bar) is only for sticky bars such as the header and sidebar; Material/Overlay stays for native platforms only (iOS and macOS menus, popovers and context menus, Windows flyouts, where blur is the system look); no platform blurs the scrim behind modals (Material/Scrim is removed from Lite and every kit, 10 Dec 2026). Animations (`animate-spin`, `-pulse`, `-fade-*`, `-pop-*`, `-sheet-*`) are named in `globals.css` on the motion tokens. AI chat (24 Dec 2026, for 0.0.3): Prompt Input, Message, Conversation, Conversation List, Message Actions, Branch Switcher, Typing Indicator, Suggestions, Reasoning, Tool Call, Approval, Clarifying Question, Sources, Attachment, Model Picker, Context Meter; no animation library, only the motion tokens and CSS. Their built-in words are a `LABELS` object in the component's file, changed with the `labels` prop. The same 16 are native too (SwiftUI, Compose, WinUI 3, in the component packages); their built-in words are `LiteChatLabels`. AI agents and media (25 Dec 2026, for 0.0.3, code first, Figma follows): Plan, Task List, Checkpoint, Queue, Agent Card, Subagent Tree, Run Timeline, Artifact Panel, Diff Viewer, Terminal, Stack Trace, Test Results, Web Preview, Voice Input, Voice Orb, Transcript, Image Generation, Workflow Canvas; same `LABELS` rule. Simple motion is CSS on the motion tokens; Queue and Voice Orb use Motion (`motion`) and Workflow Canvas uses React Flow (`@xyflow/react`), so their docs demos load on demand. With reduced motion, loops run once and stop. Inputs (25 Dec 2026): Number, Password, Search, Tag, Phone, Currency and Mention Input, Rich Text Editor (`@tiptap/*`, only in that component), Time, Color, Emoji, People and Country Picker, Rating, Inline Edit, Copy Field, Signature Pad, Keypad, Checkbox Tree, Transfer List, Filter Chips, Poll, Split Button; code first, their Figma frames come later. Navigation, overlays and feedback (25 Dec 2026): Speed Dial, Action Bar, Floating Toolbar, Hold to Confirm, Swipe to Confirm, Swipe Row, Theme Toggle (with the `useTheme` hook), Filter Builder, Image Cropper, Notification Center, Status Indicator, Usage Meter, Countdown, Lightbox, Morphing Dialog (`motion`, its demo loads on demand), Coachmark, Page Header, Tree View, Bottom Tab Bar, Dock, Scroll Progress; also code first. Data and collaboration (25 Dec 2026): Timeline, Carousel, Sortable List, Rolling Number, Image Compare, Key Value List, Comparison Table, JSON Viewer, Audio Player, Video Player, Event Calendar, Gantt, Kanban, Org Chart, Leaderboard, File Manager, Editable Grid, Swipe Deck, Comment Thread, Activity Feed, Reaction Bar, Presence Bar, Live Cursors, Version History; also code first. The same 24 are native too (`Data*.swift` and `Collaboration.swift`; `LiteDataViews`, `LiteMedia`, `LiteSchedule`, `LiteBoards` and `LiteCollaboration.kt`; `Data/` in LiteDS.Components), with their built-in words in `LiteDataLabels`. `@dnd-kit/*` is only in Kanban and Sortable List; shared parts are in `data-utils.tsx` and `media-controls.tsx`; demo sound and video are in `public/demo/`. Charts (25 Dec 2026): Area, Bar (grouped, stacked), Donut, Sparkline, Radar, Radial, Scatter, Heatmap, Funnel, Gauge, Treemap, Waterfall, Sankey, Candlestick, Bullet, Box Plot; also code first, our own SVG and no chart library. Shared: `chart-parts.tsx` (card, axes, tooltip, arrow keys, table) and `chart-utils.ts` (series colors in a fixed order checked for color blindness in Light and Dark: blue, amber, cyan, green, red, then gray). Effects and landing (25 Dec 2026): Marquee, Bento Grid, Text Reveal, Text Shimmer, Text Scramble, Text Morph (`motion`), Typewriter, Gradient Text, Blur Fade, Animated List, Animated Beam, Border Beam, Spotlight Card, Tilt Card, Magnetic, Ripple and Shimmer Button, Dot Pattern, Grid Pattern, Particles, Confetti, Globe (`cobe`), Device Mock, Progressive Blur, Testimonial Card, Orbiting Circles; CSS on the motion tokens otherwise, shared parts in `effect-utils.ts`; also code first. All shown at `/preview` (dev/staging only, `noindex`, 404 on production). New token `color/danger-solid` (red-600 in Light and Dark) fills the Danger button so white text passes contrast in Dark; `color/danger` stays for text and icons. |

## Design direction (decided)

- Reference: **Fluent 2** for structure: principles → foundations (color, typography, layout, elevation, motion,
  iconography, accessibility, content) → components (each page: usage, anatomy, behavior, accessibility, do/don't).
  **Primer** for short token names, **shadcn** for code distribution (already the PRD benchmark).
- Lightweight on purpose: 3–4 principles (draft: Ringan, Jelas, Aksesibel sejak awal, Satu sumber — Figma = token
  = code), two token layers only (global → semantic, no component tokens), few variants and sizes.
- Design first: tokens and components are coded only from the Figma design Rahman approves (Figma page link still
  to come from Rahman).
- Platforms and cost: tokens serve every OS (one W3C JSON → CSS, Tailwind, Swift, Android via Style Dictionary);
  components are web/React first; other frameworks come later (see Packages). Everything stays $0: Vercel
  Hobby (non-commercial), public npm, GitHub Actions free minutes, Figma Community.
- **Packages** (decided 8 Dec 2026), laid out like the Lite Icons packages list (card, version, install command,
  Guide / npm, "Coming soon" badge shown from the start):
  - `@liteds/tokens`: color, type, spacing tokens as CSS variables and JSON, plus Swift (iOS), Kotlin/Compose
    (Android) and XAML (Windows) exports, all generated. v1.
  - `@liteds/css`: base stylesheet with the Light and Dark themes, for any framework. v1.
  - `@liteds/react`: the React components. v1.
  - `@liteds/vue`, `@liteds/svelte`, `@liteds/astro`, `@liteds/angular`, `@liteds/react-native`: same component names and
    props. All of them are on `dev` for 0.0.3 (pattern: `packages/vue/CONTRIBUTING.md`; how Astro differs:
    `packages/astro/CONTRIBUTING.md`); React Native leaves out what needs a pointer or a wide screen:
    `packages/react-native/CONTRIBUTING.md`.
  - In Figma: a Packages section in `Get Started / Develop`, after Requirements (one card per package).
- No public API: the registry is static JSON at `/r/<name>.json`; tools run in the browser. A small server store
  only if anonymous stats are ever wanted.

## To build (next session, after Rahman's go-ahead on the plan)

1. **Rename in code and docs**: site name, titles, OG image, JSON-LD (`Organization` / `WebSite` = Lite Design
   System), footer family links (Lite Icons, Lite Logos), README, NOTES.md, CLAUDE.md,
   DEVELOPMENT.md, TESTING.md, docs/SEO.md, docs/RELEASE-CHECKLIST.md, `.claude/launch.json`, `package.json` name.
   "Lite UI" goes away everywhere (copy, metadata, docs); the short name is "Lite". `package.json` name `liteds`.
2. **Move the domain**: `SITE.url` → `https://litedesignsystem.vercel.app` (canonical, sitemap, robots, OG, IndexNow
   workflow `SITE_URL`, e2e tests); the old `liteuidesign.vercel.app` was removed on purpose (no redirect); branch domains `litedesignsystem-dev.vercel.app` (dev) and
   `litedesignsystem-staging.vercel.app` (staging), old `liteuidesign-dev/-staging` removed; workflow
   dispatch paths `repos/rahmanhp/lite/...`.
3. **Search Console**: Rahman adds a URL-prefix property for `https://litedesignsystem.vercel.app/` (the same HTML
   file `public/google15f00b94d0e2a82c.html` verifies it if the account is the same; otherwise he sends a new file),
   submits `sitemap.xml`, and keeps the old property only as history (no Change of Address: the old domain is gone).
4. **PRD.md**: rename to Lite Design System (no "Lite UI"), packages `@liteds/*`, store prefix `liteds:`; features unchanged.
5. Ship as a re-released **0.0.0** (Reset version in DEVELOPMENT.md, CHANGELOG 0.0.0 entry rewritten by hand) after Rahman says to release. Vercel: branch domains
   `litedesignsystem-dev.vercel.app` (dev) and `litedesignsystem-staging.vercel.app` (staging) and the production
   `litedesignsystem.vercel.app` are set. Check the IndexNow
   `deployment_status` trigger this time (it did not fire for 0.0.0; it was dispatched by hand).

## Decided on 7 Dec 2026 (answers to the open items)

- Lite UI: no longer a separate product or name; everything is Lite Design System.
- npm scope `@liteds/*`; storage key prefix `liteds:`; the `liteds` prefix is the default for any new name.
- Internal and short name: **Lite** (a lightweight design system); sub-brands Lite Icons and Lite Logos.

- Hero line (English, from the Figma Application Home): **"Design and build light, clear products for every screen."** (The old Indonesian tagline "Sistem desain yang ringan" is retired.)
- Principles: **Ringan**, **Jelas**, **Aksesibel sejak awal**, **Satu sumber** (Figma = token = code).
- Branches: work only on `dev`; releases go to `staging` and `main` through `deploy`. No other branches.

## Foundations (decided 7 Dec 2026, drawn in Figma first)

Figma root file: **Lite** (`https://www.figma.com/design/VE35tJrO114xorqtjOaOwI/Lite`). It is the single source of
the design; Lite Icons and Lite Logos files use it as a library instead of keeping their own tokens.

**Identity.** Neutral base (as Lite Icons) plus one accent: **`#1955FF`** (`blue-600`). Logo: the Figma `Logo`
components (Lite, Lite Icons, Lite Logos × Auto, Black, White, Mono Black, Mono White) and `Logo Mark`; the site
uses color Auto (mark `fg`, L `bg` with a `primary` foot, wordmark `fg`), and the favicon is the Auto mark.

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

**Typography.** **Lite Sans** for all text and **Lite Mono** for code (24 Dec 2026, replacing Manrope and JetBrains
Mono, the fonts they are based on; see `rahmanhp/litefonts`); weights 400, 500, 600. Line heights on the 4px grid. The
font tokens keep the old names as fallbacks, so projects that load Manrope themselves still work. The site
installs `@liteds/fonts` from npm; after a new version, run `npm run plugins:build`, because the plugins embed the font.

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
`slow` 250ms, `slower` 400ms, `slowest` 600ms, `loop` 1500ms; easing `out` (0.22, 1, 0.36, 1) and `in-out`; springs
`snappy` (300ms, bounce 0) and `gentle` (500ms, bounce 0.15); reduced motion = opacity only or instant.
**Breakpoints** `sm` 640, `md` 768, `lg` 1024, `xl` 1280. **Z-index** `dropdown`, `sticky`, `overlay`, `modal`,
`toast`.

**Tokens and Figma.** Two layers: collection *Primitives* (color scales, one mode, hidden from publishing) and
*Semantic* (modes Light and Dark); sizes live in a third collection, *Dimension* (`space/*`, `radius/*`, `border/*`,
one mode). Text styles (`Display/…`, `Heading/H1…H6`, `Body/…`, `Caption/…`, `Code/Default`) and effect styles
(`Elevation/sm|md|lg`) sit beside them; `Code/Default` uses JetBrains Mono in Figma as a stand-in for the system mono
stack. Same name everywhere: Figma `color/fg-muted` → CSS `--color-fg-muted` → Tailwind `text-fg-muted`;
each Figma variable's code syntax is set to its CSS variable. Pages: Cover, Readme, Foundations (Color, Typography,
Spacing & Layout, Radius & Elevation, Motion, Iconography, Logos), Components, Blocks, Changelog.

**Language.** Everything in Figma is written in English. The website is English only for now (copy in
`src/content/en.ts`); designs are never duplicated per language.

**Site structure.** Same groups as the Figma file; English URLs, labels from the content files: `/`,
`/get-started/<name>`, `/language/<name>`, `/practices/<name>`, `/foundations/<name>`,
`/setup/<platform>`, `/components/<platform>/<category>/<name>`, `/blocks/<platform>/<category>/<name>` (platforms: `web`, `ios`,
`macos`, `android`, `windows`, `react-native`), `/tools/<name>`, `/changelog`, `/r/<name>.json`.
Docs layout: left sidebar from 1024px, content about 720px wide, "Di halaman ini" on the right from 1280px; on
mobile the full-screen menu and bottom section bar from Lite Icons. Component pages are one page of sections:
Pratinjau, Penggunaan, Anatomi, Varian, Perilaku, Aksesibilitas, Kode, Do/Don't. Theme follows the system by default.

## Figma files and pages (final, 7 Dec 2026)

**`Lite` is the root file** for the whole ecosystem. Like Fluent 2, the docs are split into clear groups; Lite's
groups are **Get Started → Language → Practices → Foundations**, then Components and Blocks. *Language* explains who
Lite is and why (intent, character); *Practices* how to work with it; *Foundations* the technical specs (values,
tokens). Language links to Foundations instead of repeating its numbers.

Pages, top to bottom (`---` = separator):

| Page | Frames, left to right |
| ---- | --------------------- |
| Application | The Lite site at full release (Light, 1440), one frame per page named `Application / <Section> / <Page>`: Home · Get Started (4) · Language (4) · Practices (5) · Foundations (8) · Components (Overview, one frame per platform, Web / Button as the component page) · Blocks (Overview + 6) · Tools (Overview + 5) · Resources (Figma kits, Figma plugins, Lite Icons, Lite Logos, Changelog, License, Terms, Privacy) · Search (⌘K dialog over a docs page) · 404. `Site / Header` and `Site / Footer` components sit in a row above |
| Get Started | Overview (what Lite is, why, mission, vision, ecosystem) · What's new · Design (file map, using the library, modes, new projects: subscribe or duplicate a Lite Kit, syncing Icons and Logos, Community files and plugins) · Develop (install, tokens in code, shadcn registry, theming and dark mode) |
| Language | Principles (Ringan, Jelas, Aksesibel sejak awal, Satu sumber) · Personality (character, high-level tone of voice) · Visual style (why neutral + one accent, why Manrope, soft corners, light elevation, calm motion; links to Foundations) · Brand assets (Lite logo rules; roles of Lite Icons and Lite Logos) |
| Practices | Accessibility (WCAG 2.1 AA, keyboard, screen readers, checklist) · Writing (UI copy rules) · Handoff (Dev Mode, code syntax, Code Connect, checklist) · Patterns (onboarding, loading, empty states, errors; links to Blocks) · Design tokens (two layers, naming, Figma → JSON → CSS/Tailwind/Swift/Android) |
| Foundations | Color · Typography · Layout (4px spacing, breakpoints, grid, content width) · Shapes (radius, border, focus ring) · Elevation · Motion · Iconography (grid, sizes, stroke, use in components) |
| Components | One docs frame per component, `Components / <Platform> / <Name>` (Web 70, iOS 38, macOS 40, Android 39, Windows 40; the 16 AI chat components were added on 24 Dec 2026), plus `Components / Overview` (categories, platform specs, which native control does each job) and `Components / Shared` (the placeholder `Logo`). Each component frame has Overview (use it for / not for), Anatomy, Variants (the component set with every variant: type, size, state, booleans), Usage (rules, do / don't), Examples (a mockup in a browser, iPhone, Android phone or Windows window), Specs, Accessibility, Code (Web: snippet and props) or Handoff (native: SwiftUI, Compose, WinUI notes), Related. Composite components use instances of the smaller ones. Canvas rows: Overview and Shared first, then one row per platform (Web, iOS, Android, Windows) in PRD category order (Actions → Forms → Feedback → Overlays → Navigation → Data display → Layout). Native kits use their platform's controls, units and sizes; Web variants match React props. Rebuilt 8 Dec 2026; the old one-frame-per-platform kits are in Trash. Variants show, per component set: a Properties table (Property, Type, Values, Default), strips that change one property at a time (the rest at default) in Light and Dark, and a labeled matrix of every variant. Examples show only the component being discussed for real; the rest of the screen is skeleton, in Light and Dark (`Semantic` collection modes). Do / Don't previews use real component instances, not text. Native text uses per-platform text styles (`iOS/…` Large Title to Caption 2, `Android/…` Material type scale, `Windows/…` Fluent type ramp), all in Manrope; every color is a token. `Components / Shared` has the same header, sidebar and On this page as the other frames. Text, icons and outlines in the primary color use `color/link` (same blue-600 in Light, blue-400 in Dark) so they stay readable on dark surfaces; `color/primary` stays for filled backgrounds. |
| Blocks | `Blocks / Overview` plus one frame per category (Authentication, Onboarding, Dashboard, Data & settings, Marketing, App patterns) for each platform, one canvas row per platform: `Blocks / Web / <Category>`, then `Blocks / iOS and iPadOS / <Category>`, `Blocks / macOS / <Category>` and `Blocks / Android / <Category>` (9 Dec 2026). Native blocks do the same job as the Web ones with that platform's kit components only, inside an iPhone, Mac window or Android phone, and end with a Handoff table of the platform APIs to build each block with (SwiftUI, Compose). Windows blocks come later. |
| ⤷ Icons (Lite Icons) | Short link page (8 Dec 2026): `Icons / Overview` with Files (links to Lite Icons (Community) and the Lite Icons working file) and Packages (`@liteds/icons`, `@liteds/icons-react`, Coming soon). The icons themselves moved to Lite Icons (Community); the old full overview is in Trash. Code names always say the style: `HeartStrokeIcon`, `HeartSolidIcon`, `HeartTwotoneIcon`. The style name stays **Twotone**; more styles are parked. |
| ⤷ Logos (Lite Logos) | Short link page (8 Dec 2026): `Logos / Overview` with Files (links to Lite Logos (Community) and the Lite Logos working file) and Packages (`@liteds/logos`, `@liteds/logos-react`, Coming soon). The logos moved to Lite Logos (Community); the old full overview is in Trash. One style only: the brand's own colors; each logo is an **Icon** or a **Wordmark** with one category. Code: one component per brand, `GithubLogo` with a `type` prop. Target about 15,000 logos in batches; sources in order: the brand's press kit or guidelines page, then open logo sets with a clear license. Batches 1–4 (8 Dec 2026): 1,519 brands, 2,017 logos, all CC0. Batch 5 (9 Dec 2026): 462 Indonesian brands, 499 logos (the Lite Indonesian logo collection), placed in the categories they belong to, not in a country group: Finance & Bank (banks, bank apps, financing, regulators), Payments (cards, e-wallets, payment channels, switching, remittance), Telco, Media, Gaming and E-commerce, plus four new categories that had no home: Insurance, Public services, Retail, Transport & logistics. Total 1,981 brands and 2,516 logos in 23 categories. Inside a category the original sets are labelled "Global brands" and the rest are grouped by kind (State-owned banks, Cards…); component descriptions name the group only. Still to decide: single-color brands from a CC0 icon set, and wordmarks for brands that only have an icon. |
| ⤷ Kits (Lite Kits) | `Kits / Overview` (status Coming soon): what a kit is (Lite is not published; kits are made from it), the five kits with links to their files (Lite Web, iOS, macOS, Android, Windows Kit), what's inside (Cover, Get Started, Foundations, Components named without the platform, Icons & Logos inside the kit, Examples), starting a project (duplicate a kit; get a new version after a release), kits and code, updates (each release publishes an update of every kit). Sidebar: Overview, Web, iOS, macOS, Android, Windows. |
| Trash | Designs that are no longer valid |
| Cover | Thumbnail of the `Lite` file only (other files' covers live on their own pages) |

Frame names are `Page / Name` (e.g. `Foundations / Color`). Each docs frame has the header (Logo; Get Started ·
Language · Practices · Foundations · Components · Blocks), a sidebar listing the frames of its page, and an "On this
page" list with no active item (a frame shows every section at once). Header and sidebar items link to their frames.

**Wording.** Figma content names only Lite (Lite CLI, `@liteds/*`, Lite token build); it never names outside
libraries or tools. Foundations frames end with an "Across platforms" section (Web, iOS, Android, Windows values),
and examples such as motion and grid show every platform.

**Order of work:** (1) Get Started, Language, Practices, Foundations; (2) Components, complete and split per
platform; (3) Icons and Logos; (4) Application; (5) Cover.

**Files (decided 8 Dec 2026).** Ten Figma files. Working files are the sources and are never published;
Community files are self-contained (everything they need lives inside them), because a Community file cannot be
used as a library: someone who duplicates a kit that points to another file's library gets broken links.

| File | Role | Holds | Public |
| ---- | ---- | ----- | ------ |
| [Lite](https://www.figma.com/design/VE35tJrO114xorqtjOaOwI/) | Root of the system | Cover, Get Started, Language, Practices, Foundations (platform modes Web, iOS, Android, Windows, macOS), Components (`Components / <Platform> / <Name>`), Blocks, Application (the Lite site), short Icons, Logos and Kits pages linking out, Trash | No |
| [Lite Web UI Kit (Community)](https://www.figma.com/design/x0Guhd1EqCq81Oobl4nDMf/) | Release of `Lite` | The Web parts of Lite: Foundations in the Web mode, components, blocks, templates | Yes |
| [Lite iOS and iPadOS UI Kit (Community)](https://www.figma.com/design/S6m78nr9FYi2C6kO13kxXP/) | Release of `Lite` | Same for iOS and iPadOS | Yes |
| [Lite macOS UI Kit (Community)](https://www.figma.com/design/yyAlE5BlPcqfLCHalP8Dgy/) | Release of `Lite` | Same for macOS | Yes |
| [Lite Android UI Kit (Community)](https://www.figma.com/design/17wZt12iWOZOPTGCc2w1yD/) | Release of `Lite` | Same for Android | Yes |
| [Lite Windows UI Kit (Community)](https://www.figma.com/design/BpsnJkp79QPgzkAnEiGS9e/) | Release of `Lite` | Same for Windows | Yes |
| [Lite Icons](https://www.figma.com/design/2CaiUgjZfrWBVwdn7pv0KG/) | Extension of `Lite` | Cover, Get Started, Application (the Lite Icons site, empty for now), Plugin (registration data, plugin design, Community assets), link to the Community file, Trash | No |
| [Lite Icons (Community)](https://www.figma.com/design/oISPCPL7jCkO8ayiZ5PfQj/) | Root of the icons + public | Cover, Get Started, Icons (`Icons / Overview` plus 34 category frames), Trash; variables, text styles and components all local, header nav Get Started · Icons | Yes |
| [Lite Logos](https://www.figma.com/design/XsmjDsLgVj96kQJgCSDSUZ/) | Extension of `Lite` | Cover, Get Started, Application (the Lite Logos site, empty for now), Plugin (registration data, plugin design, Community assets), link to the Community file, Trash | No |
| [Lite Logos (Community)](https://www.figma.com/design/TIDSrxh8JPtbFbaQ7eI5Ug/) | Root of the logos + public | Cover, Get Started, Logos (`Logos / Overview` plus 19 category frames), Trash; all local, header nav Get Started · Logos | Yes |

- Kits use the same page and frame names as `Lite`, without the platform: `Components / Button`, not
  `Components / iOS / Button`. Only `Lite` names the platform.
- New versions are published as updates of the same Community file; no second copy to keep in sync by hand. Kits
  are synced from `Lite` at each release.
- Kits are design files: no npm package of their own. Web developers use `@liteds/react`; native apps use
  `LiteDSComponents` (SwiftUI for iOS and macOS), `io.github.rahmanhp:liteds-components` (Compose) and
  `LiteDS.Components` (WinUI 3), first out in 0.0.3: the system controls styled with Lite tokens. Whole screens are in
  `LiteDSBlocks`, `liteds-blocks` and `LiteDS.Blocks` (99 iOS, 110 macOS, 100 Android, 110 Windows), also first out in 0.0.3.
- Packages: everything under the `@liteds` npm org (owned by Rahman's account). `@lite` was considered (8 Dec 2026) but that npm scope already belongs to another account. Every package shows "Coming soon" in Figma until it is published. `lite-icons` / `lite-icons-react`
  (0.0.0) move to `@liteds/icons` / `@liteds/icons-react` and the old names are deprecated; Lite Logos starts as
  `@liteds/logos` / `@liteds/logos-react`. `@liteds/react` depends on `@liteds/tokens`, `@liteds/css` and
  `@liteds/icons-react`; logos stay optional.
- No Linux kit (no single native style; Linux apps built on web tech use the Web kit); revisit only on demand.

**Order of work:** Get Started and Foundations first, then Components, Blocks, Application and Cover.

**State on 8 Dec 2026.** `Lite`: all components for Web 54, iOS 22, macOS 24, Android 23, Windows 24 (macOS added
in the Platform collection, styles and every Platforms row); Blocks (Overview + 6 categories), Application (Home,
Home mobile, Docs page, Component page, Tools, Search, Menu mobile) and Cover (text only until the logo) are done;
install commands read `npx liteds add <name>`. Lite Icons and Lite Logos working files: Cover, Get Started,
Community link page, Application (site designs), Plugin (Icons: window, states, Community icon and cover; Logos: not
planned yet); each has its own local Semantic variables, text styles and Elevation styles. Lite Icons (Community) and
Lite Logos (Community): `Get Started / Overview` (how to use, more from, license and credit) and Cover; both stay
self-contained (no remote variables, styles or components). Covers are not set as file thumbnails: the API cannot,
so Rahman sets each one by hand (right-click the Cover frame, Set as thumbnail).

**State on 9 Dec 2026.** Lite Icons and Lite Logos working files: Get Started, Community and Plugin frames rebuilt
with the same anatomy as Lite's docs frames (header, 256 sidebar, 760 content, "On this page"), built from a shared
`DOC` helper stored in each file (shared plugin data `lite`/`DOC`); old frames are in Trash as "(old)"; Application
is empty until its design phase. Plugin pages: `Plugin / Overview` (status, plugin ID), `Plugin / Listing` (the
Figma Community submission data), `Plugin / Design` (preview, anatomy, specs), the windows, and for Icons the real
listing icon, cover and carousel 01–07 from `liteicons/figma-plugin/assets`. Lite Icons' plugin is in Figma review
(ID 1709631631139769940); Lite Logos' plugin is planned only. Lite Logos' Cover tiles now all hold logos. Both
Community covers now follow the kit cover style (Lite mark, "LITE DESIGN SYSTEM" caption, title "Lite Icons" or
"Lite Logos" in Manrope ExtraBold 176, glows bound to `color/primary`, floating cards built from real icons or
logos and a style or type switch); the previous covers are in each Community file's Trash page as "Cover (old)".

**Kits, built 9 Dec 2026.** Rahman duplicated `Lite` five times ("Lite <Platform> Kit (Original for Community)");
the `KIT` script ran stage 1 and 2 on each. Every kit keeps Get Started, Foundations (in its Platform mode), Components
(its platform plus `Components / Shared`), Blocks (the Web kit keeps the Web blocks; the iOS and iPadOS, macOS and
Android kits got their own native Blocks page on 9 Dec 2026, six category frames each, built by the `NRUN` runner
stored in each kit; Windows has none yet), and a Cover named "Lite <Platform> Kit" with a "Figma
kit" badge and only its own platform chip. Get Started copy no longer points at Language, Practices or Tools. The
`Lite` Kits page links to the new files; the five older empty kit files can be deleted.

**Kit names and covers (9 Dec 2026).** Kits are named `Lite <Platform> UI Kit`; the iOS kit is `Lite iOS and iPadOS
UI Kit`, and every text that names the platform says "iOS and iPadOS" (device labels such as iPhone and iPad stay).
The same names are used in every kit, in `Lite` (Application included) and here. Each kit Cover (1920 × 960) follows
the Fluent 2 Community covers in Lite style: the Lite mark top left, "LITE DESIGN SYSTEM" set vertically bottom left,
the title "Lite <Platform> UI Kit" in Manrope ExtraBold (sized to fit 860 px), soft glows bound to `color/primary` and
`color/primary-subtle`, and floating real kit components on the right: a share card with the kit's own buttons, a
"Theme published" pill, a slider card, a switch, and the main action with its menu. The previous covers are in each
kit's Trash page as "Cover (old)".

**Plugin roadmap (9 Dec 2026).** Eleven Figma plugins in total, all free, all under Design tools: the Lite ecosystem
two (Lite Icons, in Figma review; Lite Logos, planned) and nine Lite plugins from PRD 6.8, planned for Phase 3:
Theme Designer (added 9 Dec 2026, Fluent 2 style: brand color → Light and Dark variables, shares logic with the
Theme editor tool), Token export, Contrast check, Detach audit, Spacing checker, File cleanup, Layer renamer, State
generator and Content filler (ID). `Application / Resources / Figma plugins` shows them in four groups (Lite ecosystem,
Theme and tokens, Quality checks, Faster work) with a status badge; the previous two-plugin page is in Trash as
"(old)". Stale counts on the site were fixed: icons are "Stroke, Solid and Twotone", logos 2,516 (icons and
wordmarks, not Color and Mono).

**Plugins, 9 Dec 2026.** Both plugin windows are 360 × 640 with the same parts: header (blue Lite mark, name, count),
search, style or type switch, grid, a detail bar (code name such as `HeartStrokeIcon` / `GithubLogo` and Copy name)
and the footer. Lite Icons is a new version: category menu, real icon artwork, Dark shows Twotone; the in-review
windows are in Trash as "(old)". Lite Logos: in Dark, brands whose press kit has a light version (GitHub, Apple,
Vercel, Instagram, TikTok, Linear, Medium) use it; the rest stay as drawn, and the background never changes. Each
Plugin page has a new 128 listing icon, a listing cover and seven carousel slides (1920 × 1080, Lite style) built
from a shared `SLIDE` helper (shared plugin data `lite`/`SLIDE`); the previous Icons images are in Trash as "(old)". The listing icon frames are empty
until the Lite logo is final. `Plugin / Listing` in both files follows the Figma publish form page by page (Describe
your resource, Images, Data security, Final details), then Network access, Carousel story and Reference, so every
value can be copied when the plugin is submitted (category Design tools; taglines kept to 50 characters or fewer;
Lite Logos' plugin ID comes after its first publish).

**Plugins built, 20 Dec 2026.** Lite Icons' and Lite Logos' plugins were rebuilt in their own repos from the new
window designs. The nine Lite plugins of that time are built in `figma-plugins/` from the `Plugins / <Name> / Design` frames
(page "Plugins (Lite Plugins)"), with the listing cover and carousel exported to each `assets/`. None is published
yet: Figma Community submission waits for Rahman's go-ahead (see DEVELOPMENT.md, "Figma plugins").

**Font switcher, 1 Jan 2027.** The tenth Lite plugin, for 0.0.3, so twelve Figma plugins in total. It lists every font in
a selection, a page or several pages, switches one or more fonts to another (all texts or only the ticked ones, weights
matched by name), and redraws text that still shows old letters after a font was updated. Samples of the letters are
drawn by Figma and sent to the window as shapes, so fonts that only Figma has show too. Built in code first; the frames
in the Lite file follow the code.

**Clip content.** Top-level design and docs frames have clip content off in every file (Lite, the five kits, the
four Icons and Logos files); only Cover frames keep it on (they are the thumbnails). Nested clipping stays where it
is intended (motion stages, Do/Don't overflow examples, Scroll Area). Text that was cut was fixed instead: Toast
descriptions now wrap, Input values truncate on one line.
Second pass (9 Dec 2026): nested frames whose clipping changed nothing (no child past the edge, no rounded corner to
cut) have clip content off too, outside component sets; what still clips is visual on purpose (rounded swatch strips
and device screens, motion stages, the plugin grids that show a cut row so they read as scrolling, the Search
viewport). The Manifest tables of Lite Icons and Lite Logos (Community) had names and slugs cut by their column; they
now fill the column and wrap. Plugin listing covers and carousel slides keep clip on, like Covers, because they are
exported as images.

**Application, 9 Dec 2026.** Every page in the sidebar now has a frame, built with the shared `SITE` and `SITEDOC`
helpers (shared plugin data `lite`/`SITE` and `lite`/`SITEDOC`). New: Resources / Changelog (releases 1.0.0 latest,
0.0.1 and 0.0.0, then how versions work), License (the Lite License from the PRD: free for personal and commercial
work, code yours to change, not for resale; credit welcome; third-party table), Terms, Privacy (no tracking cookies,
anonymous counts that respect DNT and GPC, settings in local storage under `liteds:`, Vercel hosting logs), Search
(the ⌘K dialog over a docs page: results grouped by Components, Docs and Blocks, keyboard hints) and 404 (message,
Go to home and Search the docs, six section links). Layers follow reading order: the header and footer row first,
then left to right. The License's third-party table names Radix Primitives as a placeholder until Phase 1 picks
Radix or Base UI. The Lite Icons and Lite Logos sites, the Dark versions and the final design review are done too (Website
v0 frames, Light and Dark at four widths, in each file's Application page).

**Icons in components (decided 9 Dec 2026).** Icons inside components are not linked to the Lite Icons library.
Each file (`Lite` and the five kits) has local icon components in `Foundations / Iconography`, section "Icon
components" (named like `home / stroke`, 24px, fill bound to `color/fg`); every icon in a component is an instance of
them, so selecting one leads to its main component. Iconography explains how to use any other icon (duplicate Lite
Icons (Community) or use the plugin, find the icon, swap it in) and the same for brand logos with Lite Logos. Lite
Icons and Lite Logos (working and Community files) each have a "Used in the Lite kits" section linking the five kits,
so the Community files point at each other.

**Kits: how they are made.** A kit is a duplicate of `Lite`, pruned to one platform (the API cannot copy nodes
between files, so the five empty kit files are replaced by duplicates). Steps: Rahman duplicates `Lite` five times
and names them `Lite Web UI Kit`, `Lite iOS and iPadOS UI Kit`, `Lite macOS UI Kit`, `Lite Android UI Kit`,
`Lite Windows UI Kit`; a session
then runs the `KIT` script stored in the `Lite` file (shared plugin data `lite`/`KIT`, parameters `PLAT`, `STAGE`
1 then 2, `DRY`; it refuses to change a file named `Lite`). Stage 1 removes Application, Language, Practices, the
link pages and Trash, plus every component frame and Blocks frame of other platforms except frames the kept ones
depend on (only `Components / Shared`). Stage 2 sets the Platform mode on every page, renames
`Components / <Platform> / X` to `Components / X` and `Blocks / <Platform> / X` to `Blocks / X`, lays the rows out
again (Overview, then Shared), drops nav items and links to removed frames. The kit Covers are kept from the previous
kits and relinked to the kit's own components and variables. The UI Kits page links are updated to the new files
afterwards.

**Kits, rebuilt 16 Dec 2026 (stage 7).** Rahman duplicated `Lite` again for each kit and deleted the pages the kit
does not need; the `KIT` script (stage 2) then curated each file: Platform mode, frame names and order, nav without
Language and Practices, the Overview and Shared sidebars filled with the platform's component groups, the
`Section / Plugin icons` removed from `Components / Shared`, kit copy on Get Started, Iconography, Materials and the
Blocks Overview (iOS and iPadOS and Android also keep Adaptive), and the Cover from the previous kit relinked to local
components, variables and styles. The new files replace the old kits (their file keys are in the table above).

## Site (waves 1–3 and the A–D fixes built 11 Dec 2026, on `dev` only)

The full site from the Figma Application frames was built in waves behind a production gate (`isFullSite()`), which
was removed with the 0.0.0 full release (18 Dec 2026): every build, production included, shows the full site.

- **Content, decided for the whole ecosystem (Lite, Lite Icons, Lite Logos):** pages are MDX in
  `src/content/docs/<section>/<page>.mdx`, compiled at build time by `@next/mdx` (`remark-gfm` for tables); every
  route is static (`src/app/(docs)/[section]/[...slug]/page.tsx`, `dynamicParams = false`). Elements are styled in
  `src/mdx-components.tsx`; MDX can use `CardGrid` / `DocCard`. Client JS only for islands (search, theme, sidebar,
  menu, demos).
- **Nav tree:** `src/content/docs/nav.ts` (`DOCS`) holds every section and page in Figma order with a `ready` flag.
  A page goes live by writing its MDX, adding it to `DOC_CONTENT` (`src/content/docs/index.ts`) and setting
  `ready: true`; a unit test fails if the three disagree. Only ready pages are linked (sidebar, search, pager,
  footer, Home links, sitemap); `/<section>` redirects to its first ready page; anything else is 404.
- **Shell:** `src/components/site/` — `SiteHeader` (Home and Docs variants, compact below `wide`), `DocsSidebar`
  (Find a page with `/`), `SiteSearch` (⌘K; page titles, and once something is typed the `##` sections of every
  ready page, built at build time by `getHeadings`, pages ranked above sections), `SiteMenu` (Nav Drawer),
  `ThemeToggle` (saved in `liteds:theme`), `Footer`. One inline head script (`THEME_SCRIPT` in `src/lib/theme.ts` +
  `KEYBOARD_SCRIPT` in `src/lib/keyboard.ts`, plain modules: a `"use client"` export would not run on the server)
  sets `data-theme` and `data-kbd` before paint. Docs pages get a breadcrumb, pager, On this page (from `##`
  headings), a link icon beside each `##` heading, Open in Figma (the page's `figma` node in `nav.ts`, shown once
  `SITE.figmaFile` is set) and Give feedback (the issue forms of `rahmanhp/lite`). No GitHub link in the header
  for now.
- **Keyboard hints:** `Shortcut` (`src/components/site/shortcut.tsx`) shows ⌘ on Apple devices and Ctrl elsewhere,
  and nothing on touch devices without a keyboard (`data-kbd="none"`; a Tab or modifier key press turns it on, for
  iPads with a keyboard). Variants `kbd:` and `kbd-ctrl:` in `globals.css`.
- **Code highlighting:** fenced code in MDX is colored at build time by Shiki (`src/lib/highlight.tsx`, JavaScript
  regex engine, server only, no client JS); token colors are CSS variables `--liteds-code-*` in `globals.css` that
  point at Lite color tokens. Languages: bash, tsx, ts, css, json.
- **Home:** `src/components/site/home/` from Figma Home (`231:13`), strings in `src/content/en.ts` (`home`). Demo
  components (stage, kits, platforms, blocks) are real and usable, not inert. The CTA band has floating tiles with
  real Lite components (Figma `Floating` in `Section / Call to action`, after Lite Icons): six from laptop, four
  corner tiles below, decorative and `inert`.
- **Calendar:** `captionLayout="dropdown"` gives month and year dropdowns (Figma `Web / Date Picker`,
  `Caption=Dropdown`).
- **Docs blocks** for MDX (`src/components/docs/`): `CardGrid` / `DocCard` (`to` a docs page or `href` outside),
  `Steps` / `Step`, `Callout` (Alert read as a note), `Preview` (live stage with a label and optional caption),
  `DoDont` / `Do` / `Dont`, `Swatches` / `Swatch`, `TypeSample`, `ElevationCard`; fenced code renders as Code Block
  with the language as its header. A page can show a `badge` above its H1 (`nav.ts`).
- **Wave 2 (done):** Get started (Overview, What's new, Design, Develop) and Language (Principles, Personality,
  Visual style, Brand assets), copy as in Figma.
- **Wave 3 (done):** Practices (Accessibility, Writing, Handoff, Patterns, Design tokens) and Foundations (Overview,
  Color, Typography, Layout, Shapes, Elevation, Materials, Motion, Iconography), copy as in Figma, values from the
  tokens. Foundation blocks in `src/components/docs/foundations.tsx` (`Specimen`, `TypeScale` / `TypeRow`,
  `SpacingScale` / `SpaceRow`, `RadiusScale` / `RadiusTile`, `Levels` / `Level`, `MaterialStage` (decorative),
  `Durations` / `Duration`, `IconGrid`, `IconSizes`); live demos in `src/components/docs/live.tsx` (`MenuDemo`, a real
  Dropdown Menu; `ToastDemo`, a real Toast). Patterns and Accessibility use real components (Field, Progress,
  Skeleton, Spinner, Empty State, Checkbox, Avatar). `Swatch` covers every color role.
- **Wave 4 (done, 11 Dec 2026):** Components: Overview, Web, iOS and iPadOS, macOS, Android, Windows, plus the
  first component page, Web / Button (`components/web/button`, a nested page). Copy as in Figma; Button sizes follow
  the code (32/36/44px, `asChild`, no `icon` prop). Catalog blocks in `src/components/docs/catalog.tsx`
  (`ComponentGroup`, `ComponentTile`): Web tiles show a small inert preview of the real component (keys in
  `PREVIEWS`, three Skeleton lines for the rest) and link once that component's page is ready; native tiles are
  names only at first; they have code since 0.0.3. The other Web component pages follow the Button page one by one.
- **Wave 5, Blocks (done, 11 Dec 2026):** Blocks: Overview, Authentication, Onboarding, Dashboard, Data and settings,
  Marketing, App patterns and the new Adaptive page (Figma `Application / Blocks / Adaptive`, plus the kit frames
  `Blocks / Web / Adaptive`, `Blocks / iOS and iPadOS / Adaptive` and `Blocks / Android / Foldable`). 20 blocks, one
  file each in `src/components/blocks/<id>.tsx` (registry `BLOCKS` in `index.ts`). Like shadcn, each block holds its
  example text in a `content` object in its own file, so a copied block needs only the Lite components; the frame copy
  is in `src/content/blocks.ts`. Shown by `BlockPreview` (`src/components/docs/block-preview.tsx`): header with title,
  Preview and Code tabs and a copy button (as in Figma), the block's own file colored at build time. Blocks size with container queries (`@container`, `@sm`/`@md`/`@lg` = the breakpoint
  tokens), so they work in a page, a panel or a dialog; the Adaptive list-detail shows Compact (375), Medium (768,
  collapsed sidebar) and Expanded (1280, full sidebar) in fixed-width canvases that scroll sideways.
- **Wave 6, Tools (done, 11 Dec 2026):** Tools: Overview, Palette generator, Contrast checker, Type scale, Token
  converter and Theme editor, all working in the browser (Figma `Application / Tools / …`, without the "Coming soon"
  badges). Components in `src/components/tools/`, logic with unit tests in `src/lib/tools/` (`color.ts`: WCAG
  contrast, OKLCH scales with the base as step 600, the nearest Lite color that passes, Lite semantic colors per mode
  read from `tokens/`; `type-scale.ts`; `tokens.ts`: W3C, Figma export and Style Dictionary in, CSS, Tailwind v4
  `@theme`, flat JSON or TypeScript out, aliases kept as `var(--…)` in CSS). Settings stay in local storage under
  `liteds:tools:<tool>` (`useToolState`, no server). Copy that described features the tools do not have was made
  true on the site: Palette step 2 is "Check the scale" (no curve sliders), Token converter aliases become
  `var(--blue-600)` (no `liteds` prefix added), Theme editor edits five roles (no radius or font) and has no link to
  Figma plugins until that page is ready. Figma now shows the same copy (review fixes, 11 Dec 2026).
- **Wave 7, Resources (done, 11 Dec 2026):** Figma kits, Figma plugins, Lite Icons, Lite Logos, Changelog, License,
  Terms and Privacy (Figma `Application / Resources / …`). `src/components/docs/resources.tsx` holds the kit cards
  (inert previews from tokens), the Lite Logos stats and the release notes, read from `CHANGELOG.md` at build time
  (newest release marked "Latest"). Copy now matches what is real: Privacy lists only page views and page speed
  (Vercel Web Analytics and Speed Insights, no cookies, no Do Not Track line); Changelog shows only real releases (no
  1.0.0 sample, no registry "Update in one step" callout); License has no shadcn CLI row and Terms no registry; Figma
  plugin links stay hidden ("In review", "Planned") until they are live (`SITE` in `src/lib/site.ts`); each kit card links
  to its Figma Community file (`SITE.figmaKits`, published 19 Dec 2026); Lite Icons links to its site and the npm package
  `@liteds/icons-react` (formerly `lite-icons-react`). Figma now shows the same copy (review fixes, 11 Dec 2026).
- **Review fixes (11 Dec 2026):** Tools / Overview (Figma Light and Dark, and the site) lists all tools without the
  Palette generator demo; tool frames lost their "Coming soon" badges. Site: the pager follows Figma `Pager` (arrow on
  the outer edge, Previous right-aligned, one card keeps half width); the docs sidebar is fixed under the header (search on top, only
  the list scrolls) and the footer slides over it; theme changes (button or system) swap colors with transitions off; copy from
  the Palette export menu and the theme download show a success toast; DocCard status badges sit on the icon row as in
  Figma; the block frame has no gap above the canvas; the Theme editor export cards use two columns.
- **Stage 1 audit (11 Dec 2026):** `color/inverse` is now the opposite of `bg` (neutral-950 Light, neutral-50 Dark) in
  Figma and `tokens/`; `ease/standard` and `radius/2xl` moved to Trash as "(old)"; the Home motion card uses
  100/150/250 ms; the Lite ecosystem cards have equal visual blocks (Figma and code); the version chip shows in both
  headers with a "Last updated" tooltip from `CHANGELOG.md` (Figma `Site / Header / Version (hover)` on Local
  Components); "Kits" is now **Lite UI Kits** (Figma page `⤷ Lite UI Kits`, Home section, copy). Foundations already
  matched the tokens (per-platform columns stay as they are).
- **Stage 5.2, packages, registry and CLI (16 Dec 2026, on `dev`, not published):** Lite has its own ecosystem
  (shadcn is only the benchmark; Radix stays for the hard primitives). `npm run packages`
  (`scripts/build-packages.js`) builds `packages/*/dist`: `@liteds/tokens` (plain CSS variables, the Tailwind theme,
  W3C JSON, Swift, Kotlin, XAML), `@liteds/css` (`src/styles/lite.css`, the Tailwind v4 theme shared with the site)
  and `@liteds/react` (`src/components/ui` compiled with tsc, plus `styles.css` for Tailwind's `@source`). The Lite
  registry is static JSON at `/r/index.json` and `/r/<name>.json` (`src/lib/registry.ts`, its own schema at
  `/schema/registry.json`): `cn`, every component and every block (`block-<name>`).
  `@liteds/cli` (`packages/cli/index.mjs`, no dependencies) has `init` (writes `lite.json`, adds `@liteds/css`),
  `add` (copies items and their Lite dependencies, maps aliases, installs npm packages; keeps existing files unless
  `--overwrite`) and `list`. All share one version, `0.0.0-next.0`, dist-tag `next`; published on npm on 16 Dec 2026 by the "Publish npm
  packages" workflow (as in Lite Icons).
- **Stage 6, Lite Plugins (16 Dec 2026, Figma only):** page `⤷ Plugins (Lite Plugins)` in the Lite file:
  `Plugins / Overview` (title "Lite Plugins"; three groups, how they work, status), then for each of the nine plugins
  `Plugins / <Name> / Design` (window 360 × 640 in Light and Dark, Empty and Error states, anatomy) and
  `Plugins / <Name> / Listing` (same structure as `Plugin / Listing` in Lite Icons: Describe your resource,
  Images, Data security, Final details, Network access, Carousel story, Reference) and
  `Plugins / <Name> / Carousel` (listing icon 128, cover and Carousel 01–05 at 1920 × 1080, built from the
  plugin's own windows). Each plugin has its own icon, the `Plugin Icon` component set in
  `Components / Shared` (`Section / Plugin icons`, styled like the Logo Mark), used in the listings, carousels and
  plugin windows. Frames run Overview, then Design, Listing, Carousel per plugin, left to right. Data lives in
  shared plugin data `lite`/`PLGDATA`, built by `PLG` (Design) and `PLGC` (Carousel) on top of `P`. Develop in Figma and the site
  now show `npx @liteds/cli` (and the `@liteds/cli` package card). In the Lite Icons and Lite Logos files the plugin
  page is now `⤷ Plugin`, between two dividers above Trash; the Lite file's kit page is `⤷ UI Kits (Lite UI Kits)`.
- **Stage 8, `@liteds/icons*` (16 Dec 2026):** the seven Lite Icons packages moved from `lite-icons*` to
  `@liteds/icons`, `-react`, `-vue`, `-react-native`, `-svelte`, `-astro` and `-angular` (liteicons repo, folders
  `packages/icons*`), published from its `dev` as `0.0.0-next.0` (dist-tag `next`). Lite now uses
  `@liteds/icons-react` everywhere (site, `@liteds/react`, Figma copy in Lite and the five kits), and every `@liteds/*`
  package of Lite moved to `0.0.0-next.1`. The old `lite-icons` and `lite-icons-react` on npm are deprecated.
- **Plan to 0.0.0:** 2 Components, 3 Blocks (with adaptive and foldable), 4 Tools (working), 5 Resources and the
  `@liteds/*` packages as `0.0.0-next.N`, 6 design and listing drafts for the nine Lite plugins, 7 sync the five Lite UI
  Kits, 8 Lite Icons, 9 Lite Logos, 10 release. Plugins are submitted after 0.0.0.
- **Notes for Rahman:** motion values follow the tokens (100/150/250 ms) rather than the Figma Home card
  (100/200/300); card radii use tokens. What's new, the Home announcement and Home news say the 0.0.0 rename release
  and the five kits are in progress (not yet public), so the code copy differs from the Figma stand-in; update both
  when they ship. The Figma Materials copy now says menus are solid, and Personality "In the interface" shows the
  success Alert. CTA tiles have no layer blur (Lite Icons uses one): blur is kept for sticky bars only. Links to
  pages or sites that do not exist yet (Changelog, Figma Community, the plugins, the Lite Figma file) stay hidden. Wave 3
  Figma corrections (text only, Light and Dark): Motion durations normal 150 / slow 250 ms and easing out / in-out
  with the real curves, Layout breakpoints sm 640 · md 768 · lg 1024 · xl 1280, Materials Overlay row, Elevation
  "In Dark", Foundations Overview Dark card, Writing Errors preview now an Alert Danger. The `ease/standard` row (Motion) and the `radius/2xl` tile (Shapes), which have no
  token, are in Trash as "(old)" (Rahman's OK, 16 Dec 2026). `color/inverse` is white in Light and neutral-950 in Dark (it follows `bg`), so its swatch looks
  like Background; check the intent in Figma.

## Versions (ecosystem map, checked 23 Dec 2026)

One place for every version in the ecosystem, so it can be checked against real data. Re-check before each release
and update the table and the date above.

Rule (Rahman, 23 Dec 2026; replaces the 19 Dec one): one version per repo. Every package follows the version of its own
website, and `release` moves them together. Each repo moves on its own: when only Lite goes up, only the packages in
`rahmanhp/lite` go up. A release needs at least one real change somewhere in the repo; packages without changes still move.

| Product | Repo (`dev` · `staging` · `main`) | Git tags | Production | npm `latest` · `next` |
| --- | --- | --- | --- | --- |
| Lite (`rahmanhp/lite`) | 0.0.3 · 0.0.3 · 0.0.2 | v0.0.0 to v0.0.2 | v0.0.2, 24 Dec 2026 | — |
| `@liteds/tokens`, `css`, `react`, `cli` | 0.0.3 in `packages/*` | — | — | 0.0.2 · 0.0.0-next.3 |
| Lite Icons (`rahmanhp/liteicons`) | 0.0.3 · 0.0.3 · 0.0.2 | v0.0.0 to v0.0.2 | v0.0.2, 24 Dec 2026 | — |
| `@liteds/icons*` (7 packages) | 0.0.3 in `packages/*` | — | — | 0.0.2 · 0.0.0-next.1 |
| Lite Logos (`rahmanhp/litelogos`) | 0.0.3 · 0.0.3 · 0.0.2 | v0.0.0 to v0.0.2 | v0.0.2, 24 Dec 2026 | — |
| `@liteds/logos*` (7 packages) | 0.0.3 in `packages/*` | — | — | 0.0.2 · 0.0.0-next.0 |
| Lite Fonts (`rahmanhp/litefonts`) | see its own repo | v0.0.0, v0.0.1 | v0.0.1, 25 Dec 2026 | `@liteds/fonts` 0.0.1 |

Native packages have the website's version too: `LiteDS`, `LiteDSComponents` and `LiteDSBlocks` (Swift, the release tag),
`io.github.rahmanhp:liteds-tokens`, `liteds-components` and `liteds-blocks` (Maven Central), `LiteDS.Tokens`,
`LiteDS.Components` and `LiteDS.Blocks` (NuGet) and `@liteds/tokens-react-native` (npm), first out in 0.0.3. How they are built,
tested and published: "Native packages" in DEVELOPMENT.md.

Cross-dependencies (pinned exact): the Lite site uses `@liteds/icons-react` 0.0.2 and `@liteds/fonts` 0.0.1; the Lite Icons and Lite Logos sites
use `@liteds/css`, `@liteds/react` and `@liteds/icons-react` 0.0.2.

Where each number comes from:

- Repo: `version` in `package.json` on each branch (`git show origin/<branch>:package.json`); Icons and Logos also
  `src/lib/site.ts` (`version`, `releaseDate`), Lite from `package.json` + `CHANGELOG.md` (`src/lib/release.ts`).
- Tags: `git ls-remote --tags origin`.
- Production: the version button in the site header (`v0.0.1`) and the sitemap `lastmod` (equals the release date).
- npm: `npm view @liteds/<name> dist-tags`.

## Still to confirm with Rahman

- Nothing open for part 1. Text weight variants were added as text styles (`Body/Default Medium`,
  `Body/Small Medium`, `Body/Small Strong`, `Caption/Default Medium`, `Caption/Default Strong`), so no text overrides
  its style. Grid (12/8/4 columns, gutters 24/16/16, margins 64/32/16) and content widths (680 reading, 760 docs,
  1280 page) in Foundations / Layout are approved (16 Dec 2026).

## Follow-ups in other repos (listed, not started)

- **Lite Icons packages** (`rahmanhp/liteicons`): done (17 Dec 2026). The Stroke style is exported as `XStrokeIcon` /
  `xStrokeIcon` from `@liteds/icons*@0.0.0-next.1`; Lite (site and `@liteds/react`, 0.0.0-next.2) pins that version and
  uses the Stroke names.
- **Lite Logos PRD** (`rahmanhp/litelogos`): one style only. Variants become two types, `icon` and `wordmark`
  (`logos/<slug>/icon.svg`, `wordmark.svg`); drop mono recolor and the `-mono` / `-dark` files; `lite-logos-react`
  takes a `type` prop instead of `variant`; Figma components have one property, `Type`. Done in a Lite Logos session.
