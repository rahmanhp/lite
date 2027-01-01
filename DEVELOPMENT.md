# Development

Lite is a public repository (to read, not open source; see [LICENSE](LICENSE)) with a single author, Rahman (`rahmanhp`). Every commit is authored by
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
| `dev`     | Daily work, fixes, testing | Vercel preview for commits marked `[preview]`, https://litedesignsystem-dev.vercel.app |
| `staging` | Release candidate buffer   | Vercel preview, https://litedesignsystem-staging.vercel.app |
| `main`    | Production                 | https://litedesignsystem.vercel.app |

`dev` is the default branch, and these three are the only branches: no other branch is ever created or pushed.
Develop, fix and test only on `dev`; a push there with `[preview]` in the last commit message
creates a Vercel preview, and that preview is where changes get checked. `staging` is
updated only by `checkpoint` and `main` only by `deploy`, each after Rahman's go-ahead.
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
| `npm run start`      | Serves the production build (`out/`) the way Vercel does |
| `npm run nav`        | Writes `src/content/docs/nav-tree.json` from `nav.ts`; run it after a change to the docs tree |
| `npm run lint`       | ESLint (Next.js and React rules) |
| `npm run typecheck`  | TypeScript, whole project (`next typegen` first, so the route types such as `LayoutProps` exist without a build) |
| `npm test`           | Unit tests (Vitest) |
| `npm run test:watch` | Unit tests in watch mode |
| `npm run test:e2e`   | End-to-end tests (Playwright) against the production build — run `npm run build` first |
| `npm run test:e2e:smoke` | Only the tests tagged `@smoke`, as CI does on `dev` |
| `npm run plugins:build` | Builds the ten Lite Figma plugins (`figma-plugins/*/code.js` and `ui.html`); `-- --assets` also renders each `assets/icon.png` |

## Before pushing

```bash
npm run lint && npm run typecheck && npm test
npm run build && npx playwright test <file>   # only the e2e specs the change touches
```

Then check the change in the browser at 1440, 1024, 768 and 375px. The e2e suite already checks every route at
those widths for horizontal scroll; the browser check is for how it looks and moves.

E2e runs in GitHub Actions: the smoke set on a push to `dev`, the full suite on a push to `staging` (see
[TESTING.md](TESTING.md)). `staging` must be green before a release goes to `main`.

Vercel builds `dev` only when the last commit message of a push contains `[preview]` (`ignoreCommand` in `vercel.json`);
`staging` and `main` always build. This and the static export keep the Hobby limits in reach, see
[docs/VERCEL-LIMITS.md](docs/VERCEL-LIMITS.md).

## Commits

Conventional Commits, checked by commitlint in the husky `commit-msg` hook (`.husky/commit-msg`, rules in
`commitlint.config.mjs`): a commit with a wrong message is rejected before it is created. Merge commits are skipped.
There is no `pre-commit` hook; lint and unit tests run before every push and again in CI. The type decides the next version:

| Type | Bump | Use for |
| ---- | ---- | ------- |
| `fix:` | patch | Bug fixes users notice |
| `feat:` | minor | New features users notice |
| `feat!:` or a `BREAKING CHANGE:` footer | major | Big changes, such as a redesign |
| `chore:`, `ci:`, `docs:`, `test:`, `refactor:`, `style:` | patch | Internal work |

## Packages (`@liteds/*`)

`npm run packages` builds `@liteds/tokens`, `@liteds/tokens-react-native`, `@liteds/css`, `@liteds/react`, `@liteds/vue`, `@liteds/svelte`, `@liteds/astro`, `@liteds/angular` and `@liteds/react-native` into `packages/*/dist` (git-ignored);
`@liteds/cli` is `packages/cli/index.mjs` as is. The Vue source is in `packages/vue/src`; how it follows React, and how to
add another framework, is in [packages/vue/CONTRIBUTING.md](packages/vue/CONTRIBUTING.md). The Svelte, Astro and Angular
sources are in `packages/<framework>/src`, see [packages/svelte/CONTRIBUTING.md](packages/svelte/CONTRIBUTING.md),
[packages/astro/CONTRIBUTING.md](packages/astro/CONTRIBUTING.md) and
[packages/angular/CONTRIBUTING.md](packages/angular/CONTRIBUTING.md). React Native has no CSS and a gallery app of its own,
which `npm run packages` installs when it is missing: [packages/react-native/CONTRIBUTING.md](packages/react-native/CONTRIBUTING.md). Every package has the website's version: `release` moves
`packages/*/package.json` with the site (`.versionrc.js`, `scripts/package-version.js`; dist-tag `latest`; the workflow publishes only versions not on npm yet). Publish only after Rahman's go, from the cloud session, by dispatching the
"Publish npm packages" workflow (`.github/workflows/publish-npm.yml`, dry run first):
`gh api -X POST repos/rahmanhp/lite/actions/workflows/publish-npm.yml/dispatches -f ref=main -f 'inputs[dry_run]=false'`,
after the deploy. To publish an older release, run it with that release as the source (`-f 'inputs[source]=v0.0.1'`, from a
branch whose workflow has the `source` input), always oldest first: each publish takes the `latest` dist-tag.
Publishing uses npm Trusted Publishing (OIDC) only: every package lists GitHub Actions · `rahmanhp/lite` ·
`publish-npm.yml` as its trusted publisher (publish and dist-tag allowed), and its Publishing access is "disallow
bypass 2fa tokens". No token is needed for them. A brand-new
package can only get a trusted publisher once it exists on npm, and npm is ending direct publishing with tokens (January
2027), so the workflow stages its first version (`npm stage publish`): Rahman creates a short-lived granular token on
npmjs.com with Packages and scopes "Read and write (stage only)" for the scope `@liteds`, saves it as the repository
secret `NPM_TOKEN`, the workflow runs, and he approves the packages in npmjs.com → Staged Packages (2FA). A dry run says
whether the token works. Afterwards each new package gets its trusted publisher, and the token and the secret are
removed. Until the approval npm shows `0.0.0-stage`; the workflow still counts such a package as new, and skips what is
already staged. A first version has no provenance statement; later ones do. The repository is
public, so npm adds a provenance statement and checks that `repository.url` in every `packages/*/package.json` is this
repo. The workflow stamps the license and those links after the build (`scripts/stamp-packages.js`), so an older
`source` gets them too.

## Native packages (Swift, Android, Windows)

| Platform | Package | Source | Published to |
| --- | --- | --- | --- |
| iOS, iPadOS, macOS | `LiteDS`, `LiteDSComponents`, `LiteDSBlocks` | `Package.swift` (must stay at the root), `native/apple/` | nowhere: apps read the `vX.Y.Z` tag of this repo |
| Android | `io.github.rahmanhp:liteds-tokens`, `liteds-components`, `liteds-blocks` | `native/android/tokens`, `components`, `blocks` | Maven Central |
| Windows | `LiteDS.Tokens`, `LiteDS.Components`, `LiteDS.Blocks` | `native/windows/` + the package name | NuGet |

The token files in them and `LiteComponents.xaml` (Lite colors for the names in `native/windows/winui-colors.json`) are
written by `npm run tokens`; the rest is by hand. Gradle and MSBuild read the version from
the root `package.json`, so `release` needs nothing extra. `.github/workflows/native.yml` compiles and tests all three on
macOS, Ubuntu and Windows when their files change; on Windows it installs the packed `.nupkg` files in
`native/windows/TestApp`, `ComponentsTestApp` and `BlocksTestApp` and checks them in the running apps. Each run keeps
pictures of every component and block in Light and Dark for 7 days: the artifacts `gallery-apple`, `gallery-android` and
`gallery-windows` (`native/apple/Gallery` is the app that draws the Apple ones). Only Android compiles in the cloud sandbox (`cd native/android && ./gradlew
testDebugUnitTest lintRelease`, with the Android SDK in `ANDROID_HOME`).

Those pictures stand still, because GitHub's machines have animations turned off. After a change of an animation, run "Native motion"
(`native-motion.yml`, inputs `system` and `only`, a part of a scene's name): it turns animations on for the test apps only and saves
one sheet of frames per scene (`motion-macos`, `motion-windows`). The scenes are in `MotionPages.swift` and `MotionScenes.cs`.

Publish only after Rahman's go, after the deploy, with "Publish native packages" (`publish-native.yml`, dry run first):
`gh api -X POST repos/rahmanhp/lite/actions/workflows/publish-native.yml/dispatches -f ref=main -f 'inputs[dry_run]=false'`.
It uses the `release` environment: `MAVEN_CENTRAL_USERNAME`, `MAVEN_CENTRAL_PASSWORD`, `GPG_PRIVATE_KEY` and
`GPG_PASSPHRASE` for Maven Central; NuGet uses Trusted Publishing, with no secret. A version on Maven Central can't be
changed or removed. Lite Icons and Lite Logos use the same setup.

A block is one file (on Windows one XAML file with its code) that works on its own, so people can copy and edit it: helpers
are repeated in each file, all words are in one content value with an example as the default, and what people do comes out
in callbacks or events. Blocks shared by iOS and macOS are in `native/apple/Sources/LiteDSBlocks/Shared`; the ones designed
per platform are in `iOS` and `macOS`. A new block also goes in the picture app of its platform.

## Figma plugins

Ten Lite plugins live in `figma-plugins/<plugin>/` (Theme Designer, Token export, Contrast check, Detach audit,
Spacing checker, File cleanup, Layer renamer, State generator, Content filler (ID), Font switcher), built from the approved
`Plugins / <Name> / Design` frames in the Lite Figma file. Each has `manifest.json`, `icon.svg`, `src/` (`code.ts`
for the Figma main thread, `ui.ts` and `ui.html` for the window, plus pure logic files) and the generated
`code.js` and `ui.html`, which are committed because Figma loads them as they are. `figma-plugins/shared/` holds the
window shell (`ui.css`, `ui.ts`) and main-thread helpers (`main.ts`). `npm run plugins:build` bundles them with
esbuild and inlines Lite tokens (Dark on `html.figma-dark`), Lite Sans, Lite Mono and the plugin icon, so the
windows need no network access. Never edit `code.js` or `ui.html` by hand: a unit test fails when they are stale.
`figma-plugins/tsconfig.json` type-checks the plugins against `@figma/plugin-typings` (part of `npm run typecheck`).
`assets/` holds the Community listing images: `icon.png` (128, from `icon.svg`), `cover.png` and
`carousel-01..05.png` (1920 × 1080), the same images as in `Plugins / <Name> / Carousel`. Plugin IDs stay empty until each
plugin is first published to Figma Community (only on Rahman's say). See `figma-plugins/README.md`.

## Release and deploy

`release`, `checkpoint` and `deploy` are separate: `release` only bumps the version and commits
`chore(release): X.Y.Z` on `dev`; `checkpoint` ships `dev` to `staging` for the full tests and Rahman's review;
`deploy` ships `staging` to production. Run `release` once, only after Rahman confirms `dev` is bug-free and says to
release, and `deploy` only after he approves `staging`. Follow [docs/RELEASE-CHECKLIST.md](docs/RELEASE-CHECKLIST.md).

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

- `checkpoint` merges `dev` into `staging` and pushes it: CI runs the full e2e suite there. Fix any error on `dev` and
  run `checkpoint` again. Once CI is green, Rahman reviews `staging`.
- `deploy` runs only after his OK: it merges the pushed `staging` into `main` with a merge commit and pushes it, so
  only what was tested and reviewed ships; the push to `main` triggers Vercel.
- Tags come from CI: cloud sessions can't push tags, so `release` pushes only `dev`, and after `deploy` pushes
  `main` the "Tag releases" workflow (`.github/workflows/tag.yml`) tags every `chore(release): X.Y.Z` commit
  since the newest tag as `vX.Y.Z`. It then gives every tag without one a GitHub Release, with that version's notes from the site's changelog (`scripts/release-notes.js`). If it fails or a tag is missing, the cloud session re-runs it
  (`gh api -X POST repos/rahmanhp/lite/actions/workflows/tag.yml/dispatches -f ref=main`); tags are never made by hand. `main` content always equals `dev` right after a deploy.
- `0.0.0` was the first release and was released as itself. `commit-and-tag-version` can't commit a version that
  doesn't change (there is nothing to commit), so its release commit was made by hand:
  `git commit --allow-empty -m "chore(release): 0.0.0"`, then `git push origin dev` and `deploy`. The "Tag releases"
  workflow tags it like any other release. Every later release uses `release` and bumps from `0.0.0`.
- `deploy` checks the Vercel CLI login itself (`vercel whoami`). In a cloud session there is no Vercel login;
  that step fails without stopping `deploy`, and the push to `main` deploys through Vercel's Git integration.

## Environment variables (Vercel)

Phase 0 needs none. `GOOGLE_SITE_VERIFICATION` (optional) overrides `SITE.googleSiteVerification` in
`src/lib/site.ts`. `VERCEL_ENV` (set by Vercel) blocks indexing of previews in `robots.txt`.

## Troubleshooting

**Vercel CLI session expired during `deploy`.** `deploy` opens `vercel login` by itself. If login fails (for
example, no network), re-run `node deploy.js deploy`. The push to `main` already triggers Vercel's
auto-deploy; `vercel --yes` failing after login is non-fatal, so re-run it only to force a CLI deploy.

**`deploy` fails halfway.** `staging` is already pushed and nothing needs cleaning up; go back to `dev` and re-run
`deploy`.

**Version came out wrong.** `prebump.js` output always wins, so `--release-as` passed straight to
`commit-and-tag-version` has no effect. Check `node deploy.js preview`, then fix the commit types (`feat!:` or
`BREAKING CHANGE:` for a major) or pass the target with `node deploy.js release "..." X.X.X`. `prebump.js` must
print a full version number, never a bump keyword.

**`npm run lint` breaks after a TypeScript upgrade.** TypeScript is pinned to `~6.0` because
typescript-eslint (via eslint-config-next) does not support TypeScript 7 yet.

**E2E tests fail locally with "Executable doesn't exist".** Run `npx playwright install chromium`. On a machine
that already has Chromium elsewhere, point to it instead: `PLAYWRIGHT_CHROMIUM_PATH=/path/to/chrome npm run test:e2e`.

**Stale build output.** Remove `.next` and `out` and build again:

```bash
rm -rf .next out       # macOS / Linux
rmdir /s /q .next out   # Windows
```

## Reset version

Runs in a cloud session, only when Rahman asks for it. Cloud sessions can't push, delete or create tags (the GitHub
API refuses tag writes too), so the "Tag releases" workflow moves the tag with its `retag` input:

```bash
npm version 0.0.0 --no-git-tag-version        # only if package.json is not 0.0.0 already
# rewrite the CHANGELOG 0.0.0 entry by hand and commit it, then:
git commit --allow-empty -m "chore(release): 0.0.0"
git push origin dev
npm run checkpoint   # wait for green CI on staging and Rahman's OK, then:
npm run deploy
gh api -X POST repos/rahmanhp/lite/actions/workflows/tag.yml/dispatches -f ref=main -f "inputs[retag]=0.0.0"
```

`retag` deletes `v0.0.0` and makes it again on the newest `chore(release): 0.0.0` commit; without it the old tag
stays on the old release commit. Tags of versions above 0.0.0 are not removed by it. The release commit must come
after any change to `.github/workflows/`: GitHub refuses (403) a workflow token that tags a commit whose workflow
files differ from `dev`, so after such a change make the empty release commit again and re-run `retag`.
