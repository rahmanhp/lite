import fs from "node:fs";
import path from "node:path";
import packageJson from "../../package.json";

/** "## [0.0.0](https://…) (2026-12-06)" or "### [0.0.1](…) (2026-12-07)" */
const VERSION_HEADER = /^#{2,3} \[(\d+\.\d+\.\d+)\]\([^)]*\)\s*\((\d{4}-\d{2}-\d{2})\)\s*$/gm;

/** Every version in a changelog with its release date (YYYY-MM-DD), newest first as written. */
export function parseReleases(changelog: string) {
  return [...changelog.matchAll(VERSION_HEADER)].map(([, version, isoDate]) => ({ version, isoDate }));
}

/** Server only: the version in `package.json` and its release date from `CHANGELOG.md`, read at build time. */
export function getCurrentRelease() {
  const changelog = fs.readFileSync(path.join(process.cwd(), "CHANGELOG.md"), "utf-8");
  const entry = parseReleases(changelog).find((release) => release.version === packageJson.version);
  return { version: packageJson.version, isoDate: entry?.isoDate ?? null };
}

