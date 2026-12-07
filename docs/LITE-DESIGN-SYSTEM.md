# Lite Design System — rename and structure plan

Status: **agreed in chat on 7 Dec 2026, not built yet.** Work through it in a new session. Only the item under
"Still to confirm" needs Rahman's answer; everything else is decided.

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

## Still to confirm with Rahman

- Wording of the short tagline in Bahasa Indonesia (e.g. "Design system yang ringan").
