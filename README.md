# Lite Design System

Lite is a free, public design system: design tokens, accessible React, Vue, Svelte, Astro, Angular and React Native components, ready-made
blocks, web tools for designers, Figma plugins, and a Figma library that matches the code 1:1. Part of the Lite ecosystem with
[Lite Fonts](https://litefonts.vercel.app), [Lite Icons](https://liteicons.vercel.app) and [Lite Logos](https://litelogos.vercel.app).

**Live:** [litedesignsystem.vercel.app](https://litedesignsystem.vercel.app)

## Tech Stack

| Aspect | Choice |
|---|---|
| Framework | Next.js (App Router) + TypeScript |
| Styling | Tailwind CSS v4, reading Lite tokens through `@theme` (no Tailwind default values) |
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

CI in GitHub Actions runs these on every push to `dev` (e2e: the smoke set) and `staging` (the full suite); see
TESTING.md.

## Project Structure

```
src/app/         # Routes: home, docs, tools, /preview (components, dev/staging only), sitemap, robots, manifest, OG image, 404
src/components/  # Site pieces (logo, footer); ui/ holds the Lite web components
src/content/     # Every visible string (en.ts, English)
src/lib/         # Site facts, SEO/JSON-LD, release date, cn(), token-names.ts (generated)
tokens/          # Lite design tokens (W3C JSON), the code form of the Figma foundations
src/styles/      # tokens.css, generated from tokens/ by `npm run tokens`, read by Tailwind (@theme)
native/          # Swift, Kotlin and XAML tokens for iOS/macOS, Android and Windows, generated from tokens/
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
| [`CONTRIBUTING.md`](./CONTRIBUTING.md) | How to report, ask and send a change |
| [`SECURITY.md`](./SECURITY.md) | How to report a security problem |
| [`docs/RELEASE-CHECKLIST.md`](./docs/RELEASE-CHECKLIST.md) | Checklist for the next release |
| [`docs/VERCEL-LIMITS.md`](./docs/VERCEL-LIMITS.md) | How the site stays inside Vercel's free limits, step by step for the other repos |
| [`docs/WEBSITE-STANDARD.md`](./docs/WEBSITE-STANDARD.md) | How the four Lite websites look and behave |
| [`docs/SEO.md`](./docs/SEO.md) | Routes, metadata, structured data and what to update |
| `CLAUDE.md`, `NOTES.md` | Working rules for Claude |

## Feedback

[Open an issue](https://github.com/rahmanhp/lite/issues/new/choose) to report a bug or make a suggestion. Questions and ideas go to [Discussions](https://github.com/rahmanhp/lite/discussions). See also [CONTRIBUTING.md](./CONTRIBUTING.md); security problems go through [SECURITY.md](./SECURITY.md).

## License

[Lite License](./LICENSE), © Rahman HP. Use Lite free of charge in personal and commercial projects; don't resell it or
publish it as your own design system. The website code is public to read, not to reuse. Fonts and other third-party work
keep [their own licenses](./THIRD_PARTY_NOTICES.md).
