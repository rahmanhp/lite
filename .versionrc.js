// Version bumps for `release` (commit-and-tag-version). The site and the @liteds packages of this repo share one
// version and move together. CHANGELOG.md is written by hand.
const updater = require.resolve("./scripts/package-version.js");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { PACKAGES } = require(updater);

module.exports = {
  skip: {
    changelog: true,
  },
  scripts: {
    prebump: "node scripts/prebump.js",
  },
  bumpFiles: [
    { filename: "package.json", type: "json" },
    { filename: "package-lock.json", type: "json" },
    ...PACKAGES.map((p) => ({ filename: `packages/${p}/package.json`, updater })),
  ],
};
