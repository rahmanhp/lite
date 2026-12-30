# SEO

How Lite is set up for search, and what to update when something changes. Phase 0 ships one coming-soon page so
the domain and the "Lite Design System" name start aging in search before the full release. Copy is in English only; no
other language is planned for now.

## Pages

| Route | Page | Aimed at |
| ----- | ---- | -------- |
| `/` | Coming soon | "Lite Design System", "free design system", "React components", "design tokens", "Figma UI kit" |

Planned (each its own page, added with the full release): `/tools/palette`, `/tools/contrast-checker`,
`/tools/type-scale`, `/tools/token-converter`, `/tools/theme-editor`, then docs, components and blocks.

## Where things live

| What | File |
| ---- | ---- |
| Title, description, keywords, every visible string | `src/content/en.ts` |
| Site name, URL, author, language, family links, Search Console token, IndexNow key | `src/lib/site.ts` |
| Site-wide metadata (`metadataBase`, canonical, Open Graph, Twitter, verification, `<html lang>`) | `src/app/layout.tsx` |
| JSON-LD builders | `src/lib/seo.ts` |
| Sitemap / robots / manifest | `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/manifest.ts` |
| Release date (sitemap `lastModified`) | `CHANGELOG.md` via `src/lib/release.ts` |
| Open Graph image (1200×630, generated) | `src/app/og.png/route.tsx` |
| Favicon (Lite mark, Auto) / Apple icon / manifest icons | `src/app/icon.svg`, `src/app/apple-icon.png`, `public/icon-*.png`, `public/favicon.ico` (fallback) |
| IndexNow key / submission | `public/5ca681ef0edb2a2edeac7f938cd55cd6.txt`, `.github/workflows/indexnow.yml` |
| 404 page (`noindex`, added by Next.js) | `src/app/not-found.tsx` |

## What every page has

- Its own `<title>`, description, keywords and canonical URL; `<html lang="id">` and `og:locale` `id_ID`.
- Open Graph and Twitter tags sharing the generated OG image.
- JSON-LD as one `@graph`: `Organization` + `WebSite` on `/`. Tool pages will add `SoftwareApplication`, docs pages
  `TechArticle` and `BreadcrumbList`.
- One H1 with "Lite Design System" in it (visually hidden prefix on the home page).

## Search Console

Verified with Google's HTML file: `public/google15f00b94d0e2a82c.html`, served at
`https://litedesignsystem.vercel.app/google15f00b94d0e2a82c.html` (an e2e test checks it). A static export drops `.html` from URLs,
so a rewrite in `vercel.json` keeps this address. Keep the file even after
verification succeeds: Google re-checks it. A meta tag also works: `googleSiteVerification` in `src/lib/site.ts`
(or `GOOGLE_SITE_VERIFICATION` in Vercel). Once verified, submit `https://litedesignsystem.vercel.app/sitemap.xml`.

## Sitemap `lastModified`

Every URL in `/sitemap.xml` carries the live release's date: `getCurrentRelease()` (`src/lib/release.ts`) takes the
version from `package.json` and its date from `CHANGELOG.md`. A build without a release keeps the same date, so
search engines only see pages as changed when a release ships. A unit test fails if the version has no changelog
entry.

## Robots

Production allows everything and points to the sitemap. Previews (`VERCEL_ENV` other than
`production`) disallow everything, so `dev`/`staging` never compete with production.

## IndexNow

- **Key**: `5ca681ef0edb2a2edeac7f938cd55cd6`, served as plain text at
  `https://litedesignsystem.vercel.app/5ca681ef0edb2a2edeac7f938cd55cd6.txt`. Public by design, not a secret.
- **When it runs**: `.github/workflows/indexnow.yml` runs on `deployment_status` when Vercel reports a successful
  Production deployment, and by hand: `gh api -X POST repos/rahmanhp/lite/actions/workflows/indexnow.yml/dispatches -f ref=main`.
- **What it does**: checks the key file is live, reads every `<loc>` from the production sitemap and POSTs them to
  `https://api.indexnow.org/indexnow`. HTTP 200 or 202 passes.
- **Changing the key**: replace the file, the workflow value, `SITE.indexNowKey` and the key in
  `tests/e2e/pages.spec.ts` together.

## Adding a route

1. Add the page under `src/app/` with its own metadata (title, description, canonical) and JSON-LD.
2. Add it to `sitemap.ts`.
3. Add its path to `ROUTES` in `tests/e2e/helpers.ts` so the page, layout and accessibility tests cover it.

## Adding a language

1. Add `src/content/<code>.ts` with the same shape as `en.ts` (`Copy`).
2. Decide the URL scheme (Calcsss uses `/<code>/…` with `hreflang` alternates and `src/proxy.ts`) and update
   `sitemap.ts`, metadata alternates and the e2e tests.
