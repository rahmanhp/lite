# Development

Lite UI is a closed-source project with a single author, Rahman (`rahmanhp`). Every commit is authored by
Rahman. Cloud sessions are the single source of truth: development, releases, deploys and tags run only in
Claude Code cloud sessions on GitHub. A local clone is made by hand only as documentation during a pause in
development. This file is the developer guide: setup, scripts, checks, branches, release, deploy and
troubleshooting. Product requirements live in [PRD.md](PRD.md), tests in [TESTING.md](TESTING.md), and
release checklists, SEO notes and archived notes in [docs/](docs).

## Branches

```
dev ──▶ staging ──▶ main
```

| Branch    | Purpose                    | Deploys to |
| --------- | -------------------------- | ---------- |
| `dev`     | Daily work, fixes, testing | Vercel preview |
| `staging` | Release candidate buffer   | Vercel preview |
| `main`    | Production                 | https://liteuidesign.vercel.app |

`dev` is the default branch, and these three are the only branches: no other branch is ever created or pushed.
Develop, fix and test only on `dev`; a push there only creates a Vercel preview, and that preview is where
changes get checked. `staging` and `main` are updated only by `deploy`, once `dev` is confirmed bug-free.
Fixes to a feature that has not reached production go into the pending release, not a separate patch version.

All three branches were created from the first commit, so `checkpoint` and `deploy` can pull them.

## Setup

Cloud sessions clone the repo fresh, with Node and Playwright's Chromium already installed. The steps below are
for setting up a machine from scratch.

```bash
nvm use        # Node version from .nvmrc
npm install    # also installs the husky Git hooks
npm run dev    # http://localhost:3000
```

For end-to-end tests, install Playwright's Chromium once:

```bash
npx playwright install chromium
```

## Scripts

| Script               | What it does |
| -------------------- | ------------ |
| `npm run dev`        | Development server |
| `npm run build`      | Production build |
| `npm run start`      | Serves the production build |
| `npm run lint`       | ESLint (Next.js and React rules) |
| `npm run typecheck`  | TypeScript, whole project (`next typegen` first, so the route types such as `LayoutProps` exist without a build) |
| `npm test`           | Unit tests (Vitest) |
| `npm run test:watch` | Unit tests in watch mode |
| `npm run test:e2e`   | End-to-end tests (Playwright) against the production build — run `npm run build` first |

## Before pushing

```bash
npm run lint && npm run typecheck && npm test
npm run build && npm run test:e2e
```

Then check the change in the browser at 1440, 1024, 768 and 375px. The e2e suite already checks every route at
those widths for horizontal scroll; the browser check is for how it looks and moves.

CI (`.github/workflows/ci.yml`) runs the same checks on every push and pull request to `dev`, `staging` and
`main`: lint, typecheck, unit tests and build in one job, then Playwright on that build. CI must pass on `dev`
before a release.

## Commits

Conventional Commits, checked by commitlint in the husky `commit-msg` hook (`.husky/commit-msg`, rules in
`commitlint.config.mjs`): a commit with a wrong message is rejected before it is created. Merge commits are skipped.
There is no `pre-commit` hook; lint and tests run in CI on every push. The type decides the next version:

| Type | Bump | Use for |
| ---- | ---- | ------- |
| `fix:` | patch | Bug fixes users notice |
| `feat:` | minor | New features users notice |
| `feat!:` or a `BREAKING CHANGE:` footer | major | Big changes, such as a redesign |
| `chore:`, `ci:`, `docs:`, `test:`, `refactor:`, `style:` | patch | Internal work |

## Release and deploy

`release` and `deploy` are separate: `release` only bumps the version and commits it to `dev`; `deploy` only syncs
branches and ships to production. Run `release` once, then `deploy`, only after Rahman confirms `dev` is
bug-free and says to release. Follow [docs/RELEASE-CHECKLIST.md](docs/RELEASE-CHECKLIST.md).

```bash
node deploy.js build
node deploy.js push "fix:/feat:/feat!: commit message"
node deploy.js release ["fix:/feat:/feat!: commit message"] [target-version]
node deploy.js checkpoint ["fix:/feat:/feat!: commit message"]
node deploy.js deploy ["fix:/feat:/feat!: commit message"]
node deploy.js preview [target-version]
```

- `CHANGELOG.md` is written by hand (user-facing language, same style as earlier entries) before `release`;
  `.versionrc.js` skips the generated changelog.
- **Always run `preview` before `release`.** `scripts/prebump.js` decides the next full version, and
  `commit-and-tag-version` always uses what it prints: its output **replaces** any `--release-as` flag. By default
  the version comes from the commits since the last tag (see [Commits](#commits)); `preview` runs the same script,
  so it shows exactly what `release` will produce.
- To force a version, pass a full version or a bump level. `deploy.js` hands it to `prebump.js` through the
  `RELEASE_AS` environment variable, the only override a real release honours:

  ```bash
  node deploy.js preview X.X.X        # or: major | minor | patch
  node deploy.js release "chore: release X.X.X" X.X.X
  ```

- `deploy` runs `checkpoint` (`dev` → `staging`), then merges `staging` into `main` with a merge commit and
  pushes it; the push to `main` triggers Vercel.
- Tags come from CI: cloud sessions can't push tags, so `release` pushes only `dev`, and after `deploy` pushes
  `main` the "Tag releases" workflow (`.github/workflows/tag.yml`) tags every `chore(release): X.Y.Z` commit
  since the newest tag as `vX.Y.Z`. If it fails or a tag is missing, the cloud session re-runs it
  (`gh api -X POST repos/rahmanhp/liteui/actions/workflows/tag.yml/dispatches -f ref=main`); tags are never made by hand. `main` content always equals `dev` right after a deploy.
- `0.0.0` was the first release and was released as itself. `commit-and-tag-version` can't commit a version that
  doesn't change (there is nothing to commit), so its release commit was made by hand:
  `git commit --allow-empty -m "chore(release): 0.0.0"`, then `git push origin dev` and `deploy`. The "Tag releases"
  workflow tags it like any other release. Every later release uses `release` and bumps from `0.0.0`.
- `deploy` checks the Vercel CLI login itself (`vercel whoami`). In a cloud session there is no Vercel login;
  that step fails without stopping `deploy`, and the push to `main` deploys through Vercel's Git integration.

## Environment variables (Vercel)

| Variable | Used for |
| -------- | -------- |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` (or `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`) | "Notify me" list in Upstash Redis. Without them the form says sign-ups are unavailable. |
| `GOOGLE_SITE_VERIFICATION` (optional) | Overrides `SITE.googleSiteVerification` in `src/lib/site.ts` |

`VERCEL_ENV` (set by Vercel) namespaces Redis keys (`liteui:production:…`, `liteui:preview:…`) and blocks
indexing of previews in `robots.txt`.

## Troubleshooting

**Vercel CLI session expired during `deploy`.** `deploy` opens `vercel login` by itself. If login fails (for
example, no network), re-run `node deploy.js deploy`. The push to `main` already triggers Vercel's
auto-deploy; `vercel --yes` failing after login is non-fatal, so re-run it only to force a CLI deploy.

**`deploy` fails at `git checkout main` or later.** `dev` and `staging` are already pushed and nothing needs
cleaning up; re-run `deploy`.

**Version came out wrong.** `prebump.js` output always wins, so `--release-as` passed straight to
`commit-and-tag-version` has no effect. Check `node deploy.js preview`, then fix the commit types (`feat!:` or
`BREAKING CHANGE:` for a major) or pass the target with `node deploy.js release "..." X.X.X`. `prebump.js` must
print a full version number, never a bump keyword.

**`npm run lint` breaks after a TypeScript upgrade.** TypeScript is pinned to `~6.0` because
typescript-eslint (via eslint-config-next) does not support TypeScript 7 yet.

**E2E tests fail locally with "Executable doesn't exist".** Run `npx playwright install chromium`. On a machine
that already has Chromium elsewhere, point to it instead: `PLAYWRIGHT_CHROMIUM_PATH=/path/to/chrome npm run test:e2e`.

**Stale build output.** Remove `.next` and build again:

```bash
rm -rf .next          # macOS / Linux
rmdir /s /q .next     # Windows
```

## Reset version

Runs in a cloud session, only when Rahman asks for it. Remote tags are deleted through the GitHub API, since cloud
sessions can't push tags:

```bash
npm version 0.0.0 --no-git-tag-version
gh api "repos/rahmanhp/liteui/git/matching-refs/tags/v" --jq '.[].ref' | xargs -I{} gh api -X DELETE "repos/rahmanhp/liteui/git/{}"
git tag | xargs git tag -d
node deploy.js deploy "chore: reset version to 0.0.0"
```
