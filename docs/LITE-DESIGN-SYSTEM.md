# Lite Design System — rename and structure plan

Status: **agreed in chat on 7 Dec 2026, not built yet.** Work through it in a new session. Items marked
"to confirm" still need Rahman's answer; ask before building them. Everything else is decided.

## Why

`liteui.vercel.app` belongs to someone else, and the project is more than a component library: it is the umbrella
of the Lite ecosystem. The umbrella is now **Lite Design System**.

## Structure

```
Lite Design System            litedesignsystem.vercel.app (this repo)
├── Principles, Foundations   design tokens, color, type, spacing, motion, iconography, logos, accessibility, content
├── Lite UI                   the code: React components, blocks, registry (shadcn CLI), @liteui/tokens
├── Tools                     palette, contrast checker, type scale, token converter, theme editor
├── Lite Icons                own site: liteicons.vercel.app (repo rahmanhp/liteicons)
└── Lite Logos                own site (repo rahmanhp/litelogos, not live yet)
```

- **Lite Design System** is the design side and the site: principles, foundations, guidelines, docs of every
  component, blocks and tools.
- **Lite UI** stays as the name of the **code** the system ships (components, blocks, registry, npm packages),
  the way Fluent 2 (design system) ships Fluent UI React (code), and Carbon ships Carbon React. It lives inside the
  Lite Design System site (Components / Blocks sections, `/r/<name>.json` registry), not on a site of its own.
  Recommended by Claude — **to confirm**.
- **Lite Icons** and **Lite Logos** keep their own sites (standalone products with their own search terms, like
  Google Fonts for Material or IBM Plex for Carbon). The umbrella site has Foundations pages (*Iconography*,
  *Logos*) that explain their use in the system and link out; their sites link back to Lite Design System.
- Benchmarks seen: Material (m3.material.io + Google Fonts for icons/fonts), Carbon (carbondesignsystem.com +
  IBM Plex), Apple HIG (+ SF Symbols), Polaris, Atlassian, Fluent 2.

## Done already

| What | State |
| ---- | ----- |
| GitHub repo | renamed to `rahmanhp/litedesignsystem` (default branch `dev`; `dev` → `staging` → `main`). Old URLs redirect. A session's local folder may still be called `liteui`. |
| Vercel project | renamed to `litedesignsystem` (id `prj_OEU7Nh5qtHqBOL2izOwiuWEnFwCN`, team `rahman-haryanto`), production branch `main` |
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
   System), footer label "Lite Design System" (Lite UI, Lite Icons, Lite Logos), README, NOTES.md, CLAUDE.md,
   DEVELOPMENT.md, TESTING.md, docs/SEO.md, docs/RELEASE-CHECKLIST.md, `.claude/launch.json`, `package.json` name.
   "Lite UI" stays only where it means the code.
2. **Move the domain**: `SITE.url` → `https://litedesignsystem.vercel.app` (canonical, sitemap, robots, OG, IndexNow
   workflow `SITE_URL`, e2e tests); `liteuidesign.vercel.app` becomes a 308 redirect to the new domain (Vercel
   project domain `redirect`); branch domains `litedesignsystem-dev.vercel.app` (dev) and
   `litedesignsystem-staging.vercel.app` (staging), old `liteuidesign-dev/-staging` removed or redirected; workflow
   dispatch paths `repos/rahmanhp/litedesignsystem/...`.
3. **Search Console**: Rahman adds a URL-prefix property for `https://litedesignsystem.vercel.app/` (the same HTML
   file `public/google15f00b94d0e2a82c.html` verifies it if the account is the same; otherwise he sends a new file),
   submits `sitemap.xml`, and uses Change of Address from the old property if offered.
4. **PRD.md**: rename to Lite Design System with Lite UI as its code part; features unchanged.
5. Ship as **0.0.1** (CHANGELOG entry by hand) after Rahman says to release. Check the IndexNow
   `deployment_status` trigger this time (it did not fire for 0.0.0; it was dispatched by hand).

## Still to confirm with Rahman

- Lite UI's place as "the code part inside the Lite Design System site" (recommended above).
- npm scope: keep `@liteui/tokens` (recommended: short, matches Lite UI = code) or `@litedesignsystem/…`.
- Storage key prefix if a store is ever added: keep `liteui:` or use `lds:`.
- Whether internal names (local folder, "Phase 0" wording) follow the rename.
- Footer/site wording in Bahasa Indonesia for the umbrella ("Lite Design System" stays in English as a name).
