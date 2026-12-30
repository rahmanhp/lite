# Staying inside Vercel's free limits

How Lite keeps its use of the Hobby plan low. Lite is the example; Lite Fonts, Lite Icons and Lite Logos (in that order)
follow the same steps. Written on 30 Dec 2026 after testing on a `dev` preview.

## What the limits are about

- **ISR reads.** Next.js pages are static, but on Vercel a normal build keeps them in the ISR store. Each time a CDN
  location has no copy (a new deployment, a page few people open, a bot walking through the sitemap) Vercel reads that
  store and counts it per 8 KB. You see it in the response headers: `x-nextjs-prerender: 1`.
- **Deployment Storage.** 10 GB for all projects of the account together. Every deployment that is kept counts. Above the
  limit Vercel can block new deployments.

The limits themselves can't be changed on Hobby. What we can change is how much each site uses.

## Steps for a repo

### 1. Static export

1. `next.config.ts`: `output: "export"`. `npm run build` then writes plain files to `out/`.
2. Add `export const dynamic = "force-static"` to `robots.ts`, `sitemap.ts`, `manifest.ts` and every route handler.
3. Move `redirects()` from `next.config.ts` to `redirects` in `vercel.json`; an export ignores the first. When the list
   comes from code, a unit test compares both (`src/lib/__tests__/docs-nav.test.ts`).
4. A generated file needs its extension in the URL, or it is served as a download. The share image is therefore
   `src/app/og.png/route.tsx` and not `opengraph-image.tsx`.
5. A page that must be a 404 on production can't call `notFound()` for that any more: `scripts/finish-export.mjs` removes
   its files after the build (`/preview` in Lite).
6. Vercel drops `.html` from every URL of an export, so Google's verification file became a 404. A `rewrites` entry in
   `vercel.json` brings its address back. **Don't skip this one**, or Search Console loses the site.
7. `next start` doesn't work with an export. `npm run start` runs `scripts/serve-static.mjs`, which serves `out/` like
   Vercel; Playwright uses it. In `ci.yml` the build that goes to the e2e machines is `out`, not `.next`.
   The server must answer byte ranges (it does): without them a page with audio or video stays busy for 15 seconds in a
   test browser, and its tests run out of time.

It only works when nothing runs per request: no middleware, no `next/image` optimizer, no server actions, no route that
reads the request.

### 2. Lighter pages

1. Look for data that repeats in every page. A list passed as a prop to a client component is written into the HTML *and*
   into the page's data. In Lite that was the whole menu, twice, and the headings of every page for the search.
2. The menu is now `src/content/docs/nav-tree.json` (`npm run nav` writes it, a unit test fails when it is stale). Client
   components import it, so it ships once as a cached script.
3. The search loads `/search.json` the first time it opens.
4. A closed group in the sidebar has no links in the HTML. Every page is still linked from its catalog page and listed in
   the sitemap.
5. `prefetch={false}` on links in long lists: sidebar, catalog tiles, footer. Next.js otherwise loads every page whose
   link is on the screen.

| | Before | After |
| - | -: | -: |
| Button page (HTML) | 918 KB | 287 KB |
| Color page (HTML) | 838 KB | 152 KB |
| Whole build | 1.7 GB | 475 MB (1.1 GB since every platform has its own pages with a preview, 0.0.3) |

### 3. Fewer deployments

`ignoreCommand` in `vercel.json` decides whether Vercel builds a commit:

- `main` and `staging`: always.
- `dev` and anything else: only when the message of the **last commit in the push** contains `[preview]`, such as
  `fix: keep the menu open [preview]`. Without it the preview at the `-dev` address stays on the previous one.
- GitHub CI is separate and runs as before. `[skip ci]` skips CI, not Vercel.

Use `[preview]` when there is something for Rahman to look at, or something that only Vercel can show.

### 4. Settings in the Vercel dashboard

These are per project, and Rahman sets them (the Vercel connector may not change them).

1. **Block AI crawlers.** Project → Firewall → **Bot Management** (its own item in the Firewall sidebar, not on the
   Rules page) → AI Bots → Configure: **AI Crawlers = Deny**, **AI Assistants = Allow**, then Review Changes → Publish. Crawlers collect pages to train models. Assistants open a page
   because a person asked. Google and other search engines are in neither group.
2. **Keep previews 1 day.** Project → Settings → Build and Deployment → Deployment Retention Policy: **Pre-Production =
   1 day** (Rahman's choice), Production stays as it is, Save. The newest preview of `dev` and `staging` stays longer than that: Vercel
   keeps the latest Ready deployment of a branch that has its own domain, and skipped builds don't change this.

## How to check

```bash
npm run build && du -sh out
curl -sI https://<site>/<page> | grep -i x-nextjs-prerender   # nothing: a plain file. "1": still from the ISR store
```

On a preview, also check: a section URL redirects, an unknown URL is a 404, `/og.png` is `image/png`, the Google file
answers 200, the search finds a section, and a sidebar link changes the page without loading the site again.
