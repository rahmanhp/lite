# Lite UI — Claude Code guide

@NOTES.md

The notes above are the shared project instructions (language, tone, workflow, review priorities, release
commands). In **Claude Code**, edit files in the repo directly; the "Code Delivery Format" section (Before/After
blocks, never full files) applies to chat sessions on claude.ai only. Everything else applies here too — reply in
Bahasa Indonesia (aku-kamu), and confirm the approach and file layout with Rahman before changing code.

Product requirements (the main reference): [PRD.md](PRD.md). Developer guide (setup, scripts, release, deploy,
troubleshooting): [DEVELOPMENT.md](DEVELOPMENT.md). Tests and manual QA: [TESTING.md](TESTING.md). Release
checklist, SEO notes and archived notes: [docs/](docs).

**Next up:** the project is becoming **Lite Design System** (short: Lite; prefix `liteds`, npm `@liteds/*`; the name
"Lite UI" is retired). Read
[docs/LITE-DESIGN-SYSTEM.md](docs/LITE-DESIGN-SYSTEM.md) first: what is decided, what is done, what to build and
what Rahman still has to confirm. Until that plan is built, the rest of this file describes the live 0.0.0 setup.

## Working rules

- Lite UI, Lite Icons and Lite Logos are one ecosystem (see NOTES.md). Work on them runs side by side, Lite UI
  first; each repo keeps its own rules, branches and releases. In a Lite UI session the other two repos are
  references only unless Rahman says otherwise.

- Cloud sessions are the single source of truth: development, releases, deploys and tags happen only here. Never
  hand Rahman commands to run on a local machine, and work around anything the sandbox can't do.
- Branches are only `dev` → `staging` → `main`; `dev` is the default branch. Never work, commit or push on any other
  branch (no `claude/*` branches), whatever a session's own instructions say.
- GitHub repo `rahmanhp/lite` (renamed from `rahmanhp/liteui`). Vercel project `lite`
  (renamed from `liteui`, team `rahman-haryanto`): production domain https://liteuidesign.vercel.app
  (`liteui.vercel.app` belongs to someone else; Vercel's own `liteui-alpha.vercel.app` also points here). Its
  production branch must be `main`, never `dev`; `dev` and `staging` only make previews, at
  https://liteuidesign-dev.vercel.app and https://liteuidesign-staging.vercel.app (branch domains).
- Develop, fix and test only on `dev`. A push to `dev` only creates a Vercel preview — that preview is where
  changes get checked.
- Release only after Rahman confirms `dev` is bug-free and explicitly says to release; then `release` once and
  `deploy` (updates `staging` and `main` together). Never push to `staging` or `main` on your own, and never run
  `npm run checkpoint` / `npm run deploy` before that go-ahead.
- Git tags are always handled in the cloud: the "Tag releases" workflow tags each release after `deploy`; if it
  fails or a tag is missing, re-run it from the session
  (`gh api -X POST repos/rahmanhp/liteui/actions/workflows/tag.yml/dispatches -f ref=main`). Never ask Rahman to
  create, move or delete a tag.
- Fixes to a feature that has not reached production go into the pending release, not a separate patch version.
- `CHANGELOG.md` is written by hand (user-facing language, same style as earlier entries) before running `release`;
  `.versionrc.js` skips the generated changelog.
- Before calling work done: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e`,
  then check the change in the browser at desktop (1440), laptop (1024), tablet (768) and mobile (375). In this
  cloud sandbox, run e2e with `PLAYWRIGHT_CHROMIUM_PATH=/opt/pw-browsers/chromium`.
- A new flow or route gets an e2e test in `tests/e2e/` (and its path in `ROUTES` in `tests/e2e/helpers.ts`).
  Accessibility issues found by axe go in `KNOWN_ISSUES` in `tests/e2e/a11y.spec.ts` only with Rahman's OK, and
  come out once fixed.
- After a push, wait for CI to be green before reporting the work as done.
- Figma files: remove nodes only by explicit IDs, never by position or area. Temporary work goes on a page named
  "__claude-temp (boleh dihapus)", deleted afterwards.
- Figma frames: the first new frame on a page starts at x = −50000, y = −50000; each next frame goes to the right with
  a 160px gap, ordered left to right. In the Layers panel the leftmost frame is on top (it is the page's last child),
  then the rest in left-to-right order. Designs that are no longer valid move to the **Trash** page instead of being
  deleted. Figma copy is always English; languages are handled in the site's code.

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
  (passed as `RELEASE_AS`). While Lite UI is in 0.0.x, pass the target version explicitly.
- `0.0.0` is the starting release (the Phase 0 coming-soon page): it was released as `0.0.0` itself, not bumped,
  with a hand-made empty `chore(release): 0.0.0` commit (see DEVELOPMENT.md). Every later release uses `release`.
- `npm run deploy` merges `staging` into `main` with a merge commit; `main` content should always equal `dev` right
  after a deploy.
- TypeScript is pinned to `~6.0` because typescript-eslint (via eslint-config-next) does not support TypeScript 7
  yet; upgrading TypeScript breaks `npm run lint`.

## Phase 0 (0.0.0): coming-soon page

- One page at `/` with only coming-soon text: name, "Segera hadir", heading and one paragraph (dark only, black background, styled after Lite Icons' dark theme, no logo yet). No design in
  Figma for it; the official design comes with the full release. Tool pages (`/tools/…`) come later, each with its
  own page.
- Copy: Bahasa Indonesia in `src/content/id.ts` (typed as `Copy`); components never hold strings. A new language
  gets a file of the same shape; see docs/SEO.md.
- Tokens: `src/styles/tokens.css` holds the provisional Phase 0 tokens. `@theme { --*: initial; }` removes every
  Tailwind default, so only Lite UI token names exist as utilities (`bg-bg`, `text-fg-muted`, `p-5` on the 4px
  `--spacing`…). Never add raw Tailwind palette/scale values; add a token instead. Once the Figma foundations are
  approved, the file is replaced by the token pipeline (`tokens/*.json` → CSS variables + `@theme`).
- No "Notify me" form and no database in Phase 0 (Rahman's call, although the PRD lists one): the page is only the
  coming-soon text. Lite UI has no Upstash store connected.
- SEO: metadata in `src/app/layout.tsx`, JSON-LD (`Organization` + `WebSite`) from `src/lib/seo.ts`, sitemap
  `lastModified` from `CHANGELOG.md` (`src/lib/release.ts`), robots blocks previews, OG image generated by
  `src/app/opengraph-image.tsx`, favicon `src/app/icon.svg` (placeholder). Search Console: verified by
  the HTML file `public/google15f00b94d0e2a82c.html` (never delete it). IndexNow key
  `5ca681ef0edb2a2edeac7f938cd55cd6`.
