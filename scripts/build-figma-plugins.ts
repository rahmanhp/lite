/**
 * Builds the nine Lite Figma plugins in figma-plugins/<plugin>/ from their sources:
 *   src/code.ts → code.js   the main thread (bundled with esbuild; may import from src/lib, like the web tools)
 *   src/ui.html + src/ui.ts → ui.html   the window, one self-contained file: Figma loads it with no network access,
 *                           so the build inlines the Lite tokens (Dark when Figma is dark), Lite Sans and Lite Mono
 *                           (latin), the shared shell (figma-plugins/shared/ui.css), the plugin icon and the script
 * With --assets it also renders assets/icon.png (128 × 128) from icon.svg for the Community listing.
 * Run: npm run plugins:build. A unit test fails when a built file is out of date.
 */
import fs from "node:fs";
import path from "node:path";
import { buildSync } from "esbuild";

const root = path.resolve(__dirname, "..");
const dir = path.join(root, "figma-plugins");
const read = (p: string) => fs.readFileSync(path.join(root, p));

/** Every plugin folder (each has a manifest.json). */
export const PLUGINS = fs
  .readdirSync(dir)
  .filter((name) => fs.existsSync(path.join(dir, name, "manifest.json")))
  .sort();

/** Lite tokens with Figma's theme in charge: Dark follows the `figma-dark` class, not the system setting. */
function tokens() {
  const css = read("src/styles/tokens.css").toString();
  const noSystem = css.replace(/@media \(prefers-color-scheme: dark\) \{[\s\S]*?\n\}\n/, "");
  if (noSystem === css) throw new Error("tokens.css: the prefers-color-scheme block moved; update build-figma-plugins");
  if (!noSystem.includes('[data-theme="dark"]')) throw new Error('tokens.css: no [data-theme="dark"] block');
  // The site's tokens.css is a Tailwind source: its @theme block holds the light values, read here as plain :root.
  return noSystem
    .replace('[data-theme="dark"]', ":root.figma-dark")
    // Light is already the default, and a plugin follows Figma's theme as a whole.
    .replace(/\[data-theme="light"\] \{[^}]*\}\n/, "")
    .replace(/^@theme \{\n\s*--\*: initial;\n/m, ":root {\n")
    .replace(/^\/\*.*\*\/\n/, "")
    .trim();
}

function fonts() {
  const face = (family: string, file: string) =>
    `@font-face { font-family: "${family}"; font-style: normal; font-weight: 200 800; font-display: block; src: url(data:font/woff2;base64,${read(file).toString("base64")}) format("woff2"); }`;
  return [
    face("Lite Sans", "node_modules/@liteds/fonts/files/lite-sans-latin.woff2"),
    face("Lite Mono", "node_modules/@liteds/fonts/files/lite-mono-latin.woff2"),
  ].join("\n");
}

/** The plugin icon for the header: its colors become Lite roles, so it switches with Light and Dark. */
function headerIcon(plugin: string) {
  return fs
    .readFileSync(path.join(dir, plugin, "icon.svg"), "utf8")
    .replace(/ width="128" height="128"/, ' aria-hidden="true"')
    .replace(/fill="#0A0A0A"/gi, 'class="fill-fg"')
    .replace(/fill="white"/gi, 'class="fill-bg"')
    .replace(/fill="#1955FF"/gi, 'class="fill-primary"')
    .trim();
}

function bundle(entry: string, target: string) {
  const out = buildSync({ entryPoints: [entry], bundle: true, write: false, format: "iife", target, legalComments: "none", charset: "utf8" });
  return out.outputFiles[0].text;
}

const CHEVRON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

/** One plugin's code.js and ui.html, as strings. */
export function buildPlugin(plugin: string) {
  const src = path.join(dir, plugin, "src");
  const code = `// Generated from src/code.ts by scripts/build-figma-plugins.ts. Do not edit by hand: run \`npm run plugins:build\`.\n${bundle(path.join(src, "code.ts"), "es2017")}`;
  const script = bundle(path.join(src, "ui.ts"), "es2020").replace(/<\/script/gi, "<\\/script");
  const css = `${fonts()}\n${tokens()}\n${fs.readFileSync(path.join(dir, "shared/ui.css"), "utf8")}`;
  const ui = fs
    .readFileSync(path.join(src, "ui.html"), "utf8")
    .replace("<!-- @head -->", () =>
      [
        `<!-- Generated from src/ui.html by scripts/build-figma-plugins.ts. Do not edit by hand: run \`npm run plugins:build\`. -->`,
        '<meta charset="utf-8" />',
        `<title>${JSON.parse(fs.readFileSync(path.join(dir, plugin, "manifest.json"), "utf8")).name}</title>`,
        `<style>\n${css}\n</style>`,
      ].join("\n    "),
    )
    .replace("<!-- @icon -->", () => headerIcon(plugin))
    .replaceAll("<!-- @chevron -->", CHEVRON)
    .replace("<!-- @script -->", () => `<script>\n${script}</script>`);
  const left = ui.match(/<!-- @[\w-]+ -->/);
  if (left) throw new Error(`${plugin}/src/ui.html: unknown placeholder ${left[0]}`);
  return { code, ui };
}

async function main() {
  for (const plugin of PLUGINS) {
    const { code, ui } = buildPlugin(plugin);
    fs.writeFileSync(path.join(dir, plugin, "code.js"), code);
    fs.writeFileSync(path.join(dir, plugin, "ui.html"), ui);
    if (process.argv.includes("--assets")) {
      const sharp = (await import("sharp")).default;
      fs.mkdirSync(path.join(dir, plugin, "assets"), { recursive: true });
      await sharp(path.join(dir, plugin, "icon.svg")).png().toFile(path.join(dir, plugin, "assets/icon.png"));
    }
  }
  console.log(`Built ${PLUGINS.length} plugins: ${PLUGINS.join(", ")}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) main();
