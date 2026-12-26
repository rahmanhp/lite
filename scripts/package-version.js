// commit-and-tag-version updater for packages/*/package.json: sets the package's version and the versions of the Lite
// packages of this repo it depends on, so they always match the website. `@liteds/icons-react` lives in another repo
// and keeps its own version.
"use strict";

const PACKAGES = ["tokens", "tokens-react-native", "css", "react", "vue", "svelte", "astro", "angular", "react-native", "cli"];

module.exports.PACKAGES = PACKAGES;
module.exports.readVersion = (contents) => JSON.parse(contents).version;
module.exports.writeVersion = (contents, version) => {
  const pkg = JSON.parse(contents);
  pkg.version = version;
  for (const name of PACKAGES.map((p) => `@liteds/${p}`)) if (pkg.dependencies?.[name]) pkg.dependencies[name] = version;
  return `${JSON.stringify(pkg, null, 2)}\n`;
};
