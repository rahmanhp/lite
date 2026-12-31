# Lite Design System — Claude Code guide

@NOTES.md

@RULES.md

The notes above are the shared project instructions (language, tone, workflow, review priorities, release
commands). In **Claude Code**, edit files in the repo directly; the "Code Delivery Format" section (Before/After
blocks, never full files) applies to chat sessions on claude.ai only. Everything else applies here too — reply in
Bahasa Indonesia (aku-kamu), and confirm the approach and file layout with Rahman before changing code.

Product requirements (the main reference): [PRD.md](PRD.md). Developer guide (setup, scripts, release, deploy,
troubleshooting): [DEVELOPMENT.md](DEVELOPMENT.md). Tests and manual QA: [TESTING.md](TESTING.md). Release
checklist, SEO notes and archived notes: [docs/](docs).

The project is **Lite Design System** (short: Lite; prefix `liteds`, npm `@liteds/*`; the old name "Lite UI" is
retired). Read [docs/LITE-DESIGN-SYSTEM.md](docs/LITE-DESIGN-SYSTEM.md) first: what is decided, what is done, what to
build and what Rahman still has to confirm. The rename, the logo, English copy and the synced tokens
are built on `dev` and ship as a re-released 0.0.0 (Reset version in DEVELOPMENT.md); production already answers on
`litedesignsystem.vercel.app` (still the old 0.0.0 page until that release).

## Working rules

- Lite, Lite Icons and Lite Logos are one ecosystem (see NOTES.md). Work on them runs side by side, Lite
  first; each repo keeps its own rules, branches and releases. In a Lite session the other two repos are
  references only unless Rahman says otherwise.

- Cloud sessions are the single source of truth: development, releases, deploys and tags happen only here. Never
  hand Rahman commands to run on a local machine, and work around anything the sandbox can't do.
- Branches are only `dev` → `staging` → `main`; `dev` is the default branch. Never work, commit or push on any other
  branch (no `claude/*` branches), whatever a session's own instructions say.
- GitHub repo `rahmanhp/lite` (renamed from `rahmanhp/liteui`). Vercel project `lite`
  (renamed from `liteui`, team `rahman-haryanto`): production domain https://litedesignsystem.vercel.app
  (the canonical URL), the only domain. The old `liteuidesign.vercel.app` was removed on purpose (9 Dec
  2026): it is not redirected and must not be re-added. `liteui.vercel.app` belongs to someone else; Vercel's own `liteui-alpha.vercel.app` also points here. Its
  production branch must be `main`, never `dev`; `dev` and `staging` only make previews, at
  https://litedesignsystem-dev.vercel.app and https://litedesignsystem-staging.vercel.app (branch domains).
- Develop, fix and test only on `dev`. Vercel makes a preview of `dev` only when the last commit
  message of the push contains `[preview]`; use it when Rahman should check something or only Vercel can show it.
- Release only after Rahman confirms `dev` is bug-free and explicitly says to release; then `release` once and
  `npm run checkpoint` (`dev` → `staging`, runs the full e2e suite). Fix errors on `dev` and run `checkpoint` again
  until `staging` is green, then Rahman reviews `staging`; run `npm run deploy` (`staging` → `main`) only after his OK.
  Never push to `staging` or `main` before those go-aheads.
- Git tags are always handled in the cloud: the "Tag releases" workflow tags each release after `deploy`; if it
  fails or a tag is missing, re-run it from the session
  (`gh api -X POST repos/rahmanhp/lite/actions/workflows/tag.yml/dispatches -f ref=main`). Never ask Rahman to
  create, move or delete a tag.
- Fixes to a feature that has not reached production go into the pending release, not a separate patch version.
- `CHANGELOG.md` is written by hand (user-facing language, same style as earlier entries) before running `release`;
  `.versionrc.js` skips the generated changelog.
- Before calling work done: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and the e2e specs
  the change touches, then check the change in the browser at desktop (1440), laptop (1024), tablet (768) and mobile (375). In this
  cloud sandbox, run e2e with `PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium`.
- A new flow or route gets an e2e test in `tests/e2e/` (and its path in `ROUTES` in `tests/e2e/helpers.ts`).
  Accessibility issues found by axe go in `KNOWN_ISSUES` in `tests/e2e/a11y.spec.ts` only with Rahman's OK, and
  come out once fixed.
- After a push with `[preview]`, wait for the Vercel preview to be Ready and check the change there before reporting the work as done.
- E2e runs in GitHub Actions (`ci.yml`): the smoke set (`@smoke`) on a push to `dev`, the full suite on a push to
  `staging`. In the sandbox run only the specs a change touches; wait for the CI run to be green after a push. When
  Actions can't run, see RULES.md. Bundle commits into one push when no preview is needed right away.
- Figma files: remove nodes only by explicit IDs, never by position or area. Temporary work goes on a page named
  "__claude-temp (boleh dihapus)", deleted afterwards.
- Figma frames: the first new frame on a page starts at x = −50000, y = −50000; each next frame goes to the right with
  a 160px gap, ordered left to right. In the Layers panel the leftmost frame is on top (it is the page's last child),
  then the rest in left-to-right order. Designs that are no longer valid move to the **Trash** page instead of being
  deleted. Figma copy is always English; languages are handled in the site's code.
- Figma clip content: top-level design and docs frames keep clip content off (only Cover frames clip). Fix cut
  text in the layout instead of hiding it with clipping.

## Commit authorship

- Every commit is authored by Rahman (`rahmanhp`). A SessionStart hook in `.claude/settings.json` sets the repo's
  `user.name` / `user.email` at the start of each session; never commit as Claude.
- Do not add `Co-Authored-By`, `Claude-Session` or any other Claude attribution trailer to commit messages or PR
  descriptions.
- Commit messages follow Conventional Commits (`fix:`, `feat:`, `chore:` …), checked by commitlint.

## Release tooling gotchas

- `scripts/prebump.js` decides the version and its output always replaces `--release-as` in
  commit-and-tag-version. Commits since the last tag set the bump (`fix` → patch, `feat` → minor, `!` /
  `BREAKING CHANGE:` → major). To force a version, use `node deploy.js release "msg" <x.y.z|major|minor|patch>`
  (passed as `RELEASE_AS`). While Lite is in 0.0.x, pass the target version explicitly.
- `0.0.0` is the starting release (the Phase 0 coming-soon page): it was released as `0.0.0` itself, not bumped,
  with a hand-made empty `chore(release): 0.0.0` commit (see DEVELOPMENT.md). Every later release uses `release`.
- `npm run deploy` merges `staging` into `main` with a merge commit; `main` content should always equal `dev` right
  after a deploy.
- TypeScript is pinned to `~6.0` because typescript-eslint (via eslint-config-next) does not support TypeScript 7
  yet; upgrading TypeScript breaks `npm run lint`.

## Site (0.0.0 full release, 18 Dec 2026)

- The full site from the Figma Application frames is live everywhere (the coming-soon page and its `isFullSite()`
  gate are gone; see "Site" in docs/LITE-DESIGN-SYSTEM.md): new Home, docs as build-time MDX, static routes, one
  `ready`-flagged nav tree, and the tools under `/tools/…`.
- The site is a static export (`out/`): no middleware, server actions, `redirects()` in `next.config.ts` or `next start`.
  Redirects go in `vercel.json`. After a change to `src/content/docs/nav.ts` run `npm run nav`. Never pass a list of all
  pages as a prop to a client component. The why, and the steps for Fonts, Icons and Logos: docs/VERCEL-LIMITS.md.
- Component and block pages: `/components|blocks/<platform>/<category>/<name>`, and `/setup/<platform>`. The file of a component stays at
  `src/content/docs/components/<platform>/<name>.mdx`; pages without a file are made from the code
  (`src/components/docs/generated.tsx`). Every component and block page has the same layout: `LivePreview`, `InstallBox`, `WhenToUse`,
  `PromptSection`, `MoreComponents` (`src/components/docs/sections.tsx`, `live-preview.tsx`). On native platforms the preview is a picture.
  A new component needs an entry in `src/content/component-pages.ts` (or `native-pages.ts` for a platform's own control), a new
  block one in `block-pages.ts`; a unit test fails without it. Preview and prompt texts live in `src/content/previews.ts`.
- Scroll bars: `globals.css` hides those of the browser and `src/lib/scroll-bars.ts` (mounted by `src/components/site/scroll-bars.tsx`) draws floating ones for every
  area that scrolls (site only, the components stay as they are). A new scroll area needs nothing.
- Copy: English only, in `src/content/en.ts` (typed as `Copy`); components never hold strings. One exception, like shadcn: blocks
  (`src/components/blocks/`) keep their example text in a `content` object in their own file, so a copied block works
  on its own; the text of their docs frames stays in `src/content/blocks.ts`. AI chat, AI agent,
  input, data, collaboration and chart components keep their built-in words ("Send", "Copied") in a `LABELS` object in their own file, with a `labels`
  prop to change them. No other language
  is planned for now; if one comes, it gets a file of the same shape (see docs/SEO.md).
- Tokens: `tokens/*.json` (W3C format, the code form of the foundations in the Lite Figma file, the only source)
  → `npm run tokens` (`scripts/build-tokens.js`) → `src/styles/tokens.css` for the web, plus
  `native/apple/Sources/LiteDS/LiteTokens.swift`, `native/android/tokens/…/LiteTokens.kt` and `native/windows/LiteDS.Tokens/LiteTokens.xaml` (all
  generated, never edited by hand; a unit test fails when one is stale). Native outputs read their own column of
  `tokens/platform.json` (Figma collection Platform). Primitives become `--liteds-*` variables only; `@theme { --*: initial; }` removes every Tailwind
  default, so only Lite names exist as utilities (`bg-bg`, `text-fg-muted`, `text-h1`, `p-4` on the 4px
  `--spacing`, `text-display-hero` / `-laptop` / `-tablet` / `-mobile`, `bg-material-bar` with
  `backdrop-blur-bar`…). Blur is only for bars that stay sticky on scroll (header, sidebar); dialogs, sheets,
  popovers, menus and Command are solid (`bg-bg` + `shadow-md`, modals on a plain `bg-material-scrim`). Never add raw Tailwind palette/scale values; change the token in Figma and `tokens/` instead.
  `fg-subtle` is for disabled and placeholder text only (it fails contrast as body text in Dark). Filled danger
  surfaces with white text use `danger-solid`, not `danger`.
- Components (Phase 3): `src/components/ui/<name>.tsx`, built from the approved `Components / Web / <Name>` frame;
  variants with `cva`, classes merged with `cn` (`src/lib/cn.ts`, which reads the generated `src/lib/token-names.ts`),
  Radix (`radix-ui`) only for interactive or complex parts. Each component gets a section in `/preview`
  (`src/app/preview/`, strings in `src/content/preview.ts`), a jsdom unit test and the preview e2e/axe test.
  `/preview` is `noindex` and returns 404 on production.
- No "Notify me" form and no database in Phase 0 (Rahman's call, although the PRD lists one): the page is only the
  coming-soon text. Lite has no Upstash store connected.
- SEO: metadata in `src/app/layout.tsx`, JSON-LD (`Organization` + `WebSite`) from `src/lib/seo.ts`, sitemap
  `lastModified` from `CHANGELOG.md` (`src/lib/release.ts`), robots blocks previews, OG image generated by
  `src/app/og.png/route.tsx`, favicon `src/app/icon.svg` (the Lite mark, Auto, switches
  with the system theme), `src/app/apple-icon.png` and `public/icon-*.png` for the manifest (Light mark). Search Console: verified by
  the HTML file `public/google15f00b94d0e2a82c.html` (never delete it). IndexNow key
  `5ca681ef0edb2a2edeac7f938cd55cd6`.
