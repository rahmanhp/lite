# Lite UI

A free, public design system: design tokens, accessible React components, ready-made blocks, web tools for
designers, Figma plugins, and a Figma library that matches the code 1:1. Part of the Lite family with
[Lite Icons](https://liteicons.vercel.app) and Lite Logos.

**Live:** [liteuidesign.vercel.app](https://liteuidesign.vercel.app) — Phase 0: coming-soon page.

## Tech Stack

| Aspect | Choice |
|---|---|
| Framework | Next.js (App Router) + TypeScript |
| Styling | Tailwind CSS v4, reading Lite UI tokens through `@theme` (no Tailwind default values) |
| Storage | Upstash Redis ("Notify me" list) |
| Testing | Vitest (unit), Playwright + axe-core (end-to-end, accessibility) |
| Hosting | Vercel |
| Design | Figma |

## Getting Started

```bash
npm install   # Node version from .nvmrc
npm run dev   # http://localhost:3000
```

## Checks

```bash
npm run lint
npm run typecheck
npm test
npm run build && npm run test:e2e
```

CI runs all of them on every push and pull request to `dev`, `staging` and `main`.

## Project Structure

```
src/app/         # Routes: home (coming soon), /api/notify, sitemap, robots, manifest, OG image, 404
src/components/  # UI pieces (notify form, footer)
src/content/     # Every visible string, per language (id.ts)
src/lib/         # Site facts, SEO/JSON-LD, release date, "Notify me" server logic
src/styles/      # Lite UI tokens read by Tailwind (@theme)
tests/e2e/       # Playwright end-to-end and accessibility tests
docs/            # Release checklist, SEO notes, archived notes
```

## Documentation

| File | What it holds |
|---|---|
| [`PRD.md`](./PRD.md) | Product requirements (the main reference) |
| [`DEVELOPMENT.md`](./DEVELOPMENT.md) | Setup, scripts, checks, branches, release, deploy, troubleshooting |
| [`TESTING.md`](./TESTING.md) | Automated tests and the manual checklist |
| [`CHANGELOG.md`](./CHANGELOG.md) | Release notes |
| [`docs/RELEASE-CHECKLIST.md`](./docs/RELEASE-CHECKLIST.md) | Checklist for the next release |
| [`docs/SEO.md`](./docs/SEO.md) | Routes, metadata, structured data and what to update |
| `CLAUDE.md`, `NOTES.md` | Working rules for Claude |
