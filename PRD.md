# Project Requirements Document — Lite Design System

## 1. Overview

Lite Design System (short: Lite) is a free, public design system: design tokens, accessible React components, ready-made UI patterns
(blocks), web tools for designers, Figma plugins, and a Figma library that matches the code 1:1. Its icons come from
Lite Icons and its brand examples from Lite Logos; together they form the Lite ecosystem. Closed source repo, single
author (Rahman HP); the published packages and component code are free to use under the Lite License.

Benchmark: https://ui.shadcn.com (copy-paste components, blocks, CLI, themes). Lite keeps that model (users own
the component code, installed with the shadcn CLI through a Lite registry) and adds what shadcn lacks: an
official Figma library in sync with the code, a token pipeline, and designer tools built on the same tokens.

## 2. Tech Stack

Same stack and tooling as Calcsss / Lite Icons (copy the setup from `rahmanhp/calcsss`).

| Aspect | Choice |
|---|---|
| Framework | Next.js (App Router) + TypeScript — docs site, tools and registry in one app |
| Styling | Tailwind CSS v4; tokens as CSS variables |
| Components | React 19, accessible primitives (Radix Primitives or Base UI — decide in Phase 1, document why) |
| Icons | Lite Icons (`@liteds/icons-react`) |
| Tokens | Source JSON (W3C Design Tokens format) in `tokens/` → CSS variables, Tailwind theme, JSON, Figma Variables |
| Distribution | Registry JSON served at `/r/<name>.json` (shadcn CLI compatible); npm: `@liteds/tokens` |
| Storage | LocalStorage for tool settings; Upstash Redis (free) for waitlist and anonymous counts |
| Testing | Vitest + Testing Library (unit), Playwright + axe-core (e2e, accessibility, visual checks) |
| Hosting | Vercel (project `lite`; vercel.app subdomain until a custom domain) |
| Analytics | Vercel Web Analytics and Speed Insights |
| Design | Figma (Lite library file + Community file) |
| Cost | $0: free tiers only |

## 3. Goals

- A complete, free design system that designers and developers can adopt in minutes, in code and in Figma.
- Design and code in sync: same token names, component names, variants and props.
- Every tool and doc page is its own SEO entry point ("contrast checker", "type scale generator", "design token
  converter", "<component> React component").
- Accessible by default (WCAG 2.1 AA), fast, well documented.

## 4. Users

- **Developers:** install components/blocks with the CLI, use tokens, read docs.
- **Designers:** use the Figma library, the tools and the plugins; hand off with matching tokens.
- **Design-system teams:** use the token converter and theme editor as a starting point.

## 5. Phases

### Phase 0 — Coming soon (ship first, for SEO)

- One page at `/`: Lite name and logo, value proposition, short description, preview of what is coming
  (tokens, components, blocks, tools, Figma), "Notify me" form (Upstash, honeypot, rate limit, privacy note),
  links to Lite Icons and Lite Logos.
- Separate coming-soon pages for each planned tool (`/tools/contrast-checker`, `/tools/type-scale`,
  `/tools/token-converter`, `/tools/palette`) with their own title, description and a short explanation, so each
  keyword starts aging early.
- SEO: metadata, canonical, OG/Twitter image, JSON-LD (`WebSite`, `Organization`, `SoftwareApplication` for
  tools), `sitemap.ts` with real `lastModified`, `robots.ts` (previews blocked), favicon, manifest, Search Console
  verification, IndexNow key + workflow.
- Full tooling, CI, release/deploy, tests and docs in place, as in Calcsss.

**Parallel workstreams.** Figma design (foundations first, then components and blocks) runs in parallel with Phase 0
project setup and SEO. Code for foundations and components starts only from the approved Figma design: the
Figma file is the source of the design, tokens are its code form.

Lite Icons and Lite Logos adopt Lite tokens once they ship; their Figma "Design System" pages then point to Lite.

### Phase 1 — Foundations + tools
Tokens (6.1), docs site shell (6.6), tools (6.4). First real release.

### Phase 2 — Components + registry
Components (6.2), registry/CLI (6.5), Figma library for foundations and components (6.7).

### Phase 3 — Blocks + themes + plugins
Blocks (6.3), theme editor (6.4.5), Figma plugins (6.8), Figma Community file.

## 6. Features

### 6.1 Foundations (tokens)
- **Color:** primitive scales (50–950) for neutral, brand, and semantic hues; semantic tokens (`bg`, `surface`,
  `fg`, `muted`, `border`, `primary`, `success`, `warning`, `danger`, `info`, `focus`) in light and dark; all
  text/background pairs meet WCAG AA, checked by a unit test.
- **Typography:** font stack, modular type scale, line heights, weights, letter spacing; text styles
  (`display`, `h1–h6`, `body`, `small`, `caption`, `code`).
- **Spacing** (4/8 scale), **radius**, **border widths**, **shadows/elevation**, **z-index**, **breakpoints**,
  **motion** (durations, easings, reduced-motion rules), **opacity**.
- Token pipeline: `tokens/*.json` → `dist` CSS variables, Tailwind v4 theme, JSON, Figma Variables JSON; build
  script + unit tests; published as `@liteds/tokens`.
- Docs pages for every foundation with live swatches and copy buttons.

### 6.2 Components (React)
Each component: accessible (keyboard, ARIA, focus ring), themed by tokens, light/dark, variants and sizes,
`forwardRef`/`asChild` where useful, typed props, unit test + e2e/axe test, docs page with live preview, code
tab, props table, accessibility notes, do/don't, matching Figma component.

Planned set:
- **Actions:** Button, Icon Button, Button Group, Toggle, Toggle Group, Link.
- **Forms:** Input, Textarea, Select, Combobox, Checkbox, Radio Group, Switch, Slider, Date Picker, Input OTP,
  File Upload, Label, Field (label + hint + error), Form validation pattern.
- **Feedback:** Alert, Toast, Progress, Spinner, Skeleton, Badge, Empty State.
- **Overlays:** Dialog, Alert Dialog, Sheet/Drawer, Popover, Tooltip, Dropdown Menu, Context Menu, Hover Card,
  Command palette.
- **Navigation:** Tabs, Breadcrumb, Pagination, Navigation Menu, Sidebar, Stepper.
- **Data display:** Card, Table, Data Table (sort, filter, paginate, select), Avatar, Accordion, Collapsible,
  Separator, Kbd, Code Block, Chart wrapper.
- **Layout:** Container, Stack, Grid, Aspect Ratio, Scroll Area, Resizable panels.

### 6.3 Blocks (UI patterns)
Ready-made sections built only from Lite components, responsive, light/dark, each with preview + code +
install command:
- Authentication (sign in, sign up, forgot password, OTP), Onboarding steps.
- Dashboard shells (sidebar + header), stats cards, charts, activity feed.
- Data table pages, settings pages (profile, account, notifications, billing), empty states.
- Marketing: hero, features, pricing, testimonials, FAQ, CTA, footer, "trusted by" logo wall (Lite Logos).
- App patterns: command palette, file upload, comments, inbox/list-detail, kanban, calendar.

### 6.4 Tools (each its own page under `/tools/`)
1. **Palette generator** — from one color, generate a 50–950 scale (OKLCH-based), adjust hue/chroma, light and
   dark preview, export CSS/Tailwind/JSON/Figma Variables.
2. **Contrast checker** — any two colors or a whole palette matrix, WCAG 2.x AA/AAA and APCA, suggestions for the
   nearest passing shade.
3. **Type scale** — base size, ratio, font pairing (Google Fonts), line-height, live preview of a page, export
   CSS/Tailwind/tokens.
4. **Token converter** — paste/upload Figma Variables JSON or W3C tokens; convert to CSS variables, Tailwind
   theme, SCSS, JSON, Style Dictionary format; validate and show errors.
5. **Theme editor** — tweak Lite tokens (colors, radius, fonts) with live component preview; copy the theme
   CSS; shareable URL.
All tools run in the browser (no server cost), keep settings in LocalStorage, have unique metadata, how-to text
and FAQ for SEO, and link to each other.

### 6.5 Registry and CLI
- Registry items for every component, block, hook and theme at `/r/<name>.json`, following the shadcn registry
  schema, so users run `npx shadcn add <lite-ui-url>/r/button.json`.
- Docs: installation (new project, existing shadcn project), theming, dark mode, using Lite Icons.
- Registry build script + test that every item resolves and its dependencies exist.

### 6.6 Documentation site
- Sections: Getting started, Foundations, Components, Blocks, Tools, Figma, Changelog.
- Search (⌘K), table of contents, copy buttons, live previews in light/dark, responsive preview widths.
- Each page: unique title/description, canonical, JSON-LD (`TechArticle` / `SoftwareApplication`), breadcrumbs.

### 6.7 Figma library
- Variables (primitive + semantic, light/dark modes) and text styles generated from the same tokens.
- Every component with the same name, variants and properties as the code props; every block as a template.
- Community file with cover, getting started, changelog; published once components ship.

### 6.8 Figma plugins
Small plugins (each easy to find on Figma Community), sharing logic with the web tools. Eleven in total: nine Lite
plugins below, plus the Lite Icons and Lite Logos plugins (built in their own repos).
- **Theme Designer** — pick a brand color, get a full Light and Dark theme as Figma variables, contrast-checked
  (the Figma side of the Theme editor, 6.4.5; modelled on Fluent 2's Theme Designer).
- **Token export** — Figma Variables → CSS/Tailwind/JSON.
- **Contrast check** — check selected layers against WCAG; list failing text.
- **Layer renamer** — consistent names (`Button/Primary/Hover`), batch rules.
- **File cleanup** — find hidden layers, empty groups, unused local styles/variables.
- **Detach audit** — list detached instances and colors not bound to variables.
- **Spacing checker** — flag gaps/paddings off the 4/8 scale.
- **Content filler (ID)** — realistic Indonesian names, addresses, phone numbers, prices.
- **State generator** — create hover/pressed/disabled/focus variants from a base component.

### 6.9 Site chrome
- Header: logo, version chip, Docs, Components, Blocks, Tools, Figma (no repo link: the repo is private),
  Support, theme toggle, ⌘K search; menu on narrow screens.
- Footer: Lite ecosystem links (Lite Icons, Lite Logos), legal, "© <year> Lite Design System · Created by Rahman Haryanto".

### 6.10 Legal and stats
- Lite License (free for personal and commercial use, component code may be modified in user projects; the
  library itself may not be resold or republished as a competing kit), Terms, Privacy & cookies.
- Private `/stats`: copies, installs (registry hits), tool usage, Notify me count. Anonymous; respects DNT/GPC.

## 7. Non-functional requirements

- **Accessibility:** WCAG 2.1 AA for every component, block and tool; axe in CI; keyboard and screen-reader
  checks documented per component.
- **Performance:** docs pages static; previews lazy-loaded; tools fully client-side.
- **SEO:** per-page metadata, sitemap with real `lastModified`, robots, OG images, JSON-LD, IndexNow, Phase 0
  coming-soon pages indexed early.
- **Consistency:** token names, component names and props identical in code, docs and Figma (tested where possible).
- **Privacy:** no tracking cookies, anonymous counts only, personal email never published.
- **Responsive:** 1440, header breakpoint, 768 and 375px, light and dark.

## 8. Out of scope (for now)

- Vue, Svelte, Angular and React Native component packages: they are built later, but shown from the start as
  "Coming soon" on the packages list (see docs/LITE-DESIGN-SYSTEM.md, Packages).
- Paid templates, user accounts, a public repo.

## 9. Versioning

- One version for site, registry and `@liteds/tokens`; Conventional Commits; release/deploy as in Calcsss.
- First release: the coming-soon pages (Phase 0). See CHANGELOG.md.
