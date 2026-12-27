#!/usr/bin/env node
// Lite CLI: `init` sets a project up for Lite, `add` copies components and blocks from the Lite registry into it,
// `list` shows what the registry has. No dependencies: Node 20+ built-ins only.
import { execSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const REGISTRY = "https://litedesignsystem.vercel.app/r";
const CONFIG = "lite.json";
const CSS_CANDIDATES = [
  "src/app/globals.css",
  "app/globals.css",
  "src/index.css",
  "src/style.css",
  "src/styles.css",
  "src/styles/globals.css",
  "src/styles/global.css",
  "src/assets/main.css",
  "app/assets/css/main.css",
  "assets/css/main.css",
  "src/app.css",
  "src/routes/layout.css",
];
/** Each framework Lite has code for: the npm packages that tell it is used here. The first is the default. */
const FRAMEWORKS = { react: ["react", "next"], vue: ["vue", "nuxt"], svelte: ["svelte", "@sveltejs/kit"], astro: ["astro"], angular: ["@angular/core"], "react-native": ["react-native", "expo"] };
const NAMES = { react: "React", vue: "Vue", svelte: "Svelte", astro: "Astro", angular: "Angular", "react-native": "React Native" };
const NUXT_CONFIGS = ["nuxt.config.ts", "nuxt.config.js", "nuxt.config.mjs"];
const choices = new Intl.ListFormat("en", { type: "disjunction" }).format(Object.keys(FRAMEWORKS));
const HELP = `Lite CLI

Usage:
  npx @liteds/cli init              Set this project up for Lite (lite.json, and @liteds/css on the web)
  npx @liteds/cli add <name...>     Add components or blocks (e.g. add button card block-sign-in)
  npx @liteds/cli list              List everything in the registry

Options:
  --cwd <dir>        Project folder (default: the current folder)
  --registry <url>   Registry URL or folder (default: ${REGISTRY})
  --css <file>       Stylesheet that imports Tailwind (init)
  --framework <name> ${choices} (default: read from package.json)
  --overwrite        Replace files that already exist (add)
  --no-install       Skip installing npm packages`;

function parse(argv) {
  const opts = { _: [], install: true, overwrite: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--overwrite") opts.overwrite = true;
    else if (a === "--no-install") opts.install = false;
    else if (a === "--cwd" || a === "--registry" || a === "--css" || a === "--framework") opts[a.slice(2)] = argv[++i];
    else if (a === "-h" || a === "--help") opts.help = true;
    else opts._.push(a);
  }
  return opts;
}

const log = (msg) => process.stdout.write(`${msg}\n`);

function packageManager(cwd) {
  if (existsSync(join(cwd, "pnpm-lock.yaml"))) return "pnpm add";
  if (existsSync(join(cwd, "yarn.lock"))) return "yarn add";
  if (existsSync(join(cwd, "bun.lock")) || existsSync(join(cwd, "bun.lockb"))) return "bun add";
  return "npm install";
}

function install(cwd, deps, opts) {
  if (!deps.length) return;
  // Expo knows which version of a native package fits the app.
  const command = dependenciesOf(cwd).expo ? "npx expo install" : packageManager(cwd);
  const cmd = `${command} ${deps.join(" ")}`;
  if (!opts.install) return log(`Skipped: ${cmd}`);
  log(`Running: ${cmd}`);
  execSync(cmd, { cwd, stdio: "inherit" });
}

function readConfig(cwd) {
  const file = join(cwd, CONFIG);
  if (!existsSync(file)) throw new Error(`No ${CONFIG} here. Run \`npx @liteds/cli init\` first.`);
  return JSON.parse(readFileSync(file, "utf8"));
}

async function fetchItem(registry, name) {
  if (/^https?:\/\//.test(registry)) {
    const res = await fetch(`${registry.replace(/\/$/, "")}/${name}.json`);
    if (!res.ok) throw new Error(`"${name}" is not in the Lite registry (${res.status}).`);
    return res.json();
  }
  const file = join(registry, `${name}.json`);
  if (!existsSync(file)) throw new Error(`"${name}" is not in the Lite registry.`);
  return JSON.parse(readFileSync(file, "utf8"));
}

const readPackage = (cwd) => {
  const file = join(cwd, "package.json");
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
};

/** The npm packages the project lists. */
function dependenciesOf(cwd) {
  const pkg = readPackage(cwd);
  return { ...pkg.devDependencies, ...pkg.dependencies };
}

function frameworkOf(cwd, opts) {
  const names = Object.keys(FRAMEWORKS);
  if (opts.framework) {
    if (!names.includes(opts.framework)) throw new Error(`Lite has no code for "${opts.framework}". Use ${choices}.`);
    return opts.framework;
  }
  const deps = dependenciesOf(cwd);
  const found = names.filter((name) => FRAMEWORKS[name].some((dep) => deps[dep]));
  // A React Native app has React too.
  if (found.includes("react-native")) return "react-native";
  // An Astro project often has another framework next to it, for its islands.
  return found.includes("astro") ? "astro" : (found[0] ?? names[0]);
}

/** React is at the root of the registry, every other framework in its own folder. */
const registryOf = (config, opts) => {
  const registry = opts.registry ?? config.registry ?? REGISTRY;
  const framework = opts.framework ?? config.framework ?? "react";
  return framework === "react" ? registry : `${registry.replace(/\/$/, "")}/${framework}`;
};

/** The folder that `@/` stands for: `src`, `app` in a Nuxt project, or the project itself. */
function sourceFolder(cwd) {
  if (existsSync(join(cwd, "src"))) return "src/";
  const nuxt = NUXT_CONFIGS.some((f) => existsSync(join(cwd, f)));
  return nuxt && existsSync(join(cwd, "app")) ? "app/" : "";
}

/** Astro has no `@/` alias of its own, and leaves JSX as it is: the interactive parts are Preact files. */
function astroConfig(cwd, src) {
  const file = join(cwd, "tsconfig.json");
  const wanted = { jsx: "react-jsx", paths: { "@/*": [`./${src}*`] } };
  let config;
  try {
    config = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : { extends: "astro/tsconfigs/strict" };
  } catch {
    return log(`Add this to "compilerOptions" in tsconfig.json: ${JSON.stringify(wanted)}`);
  }
  const { jsx, paths, ...options } = config.compilerOptions ?? {};
  config.compilerOptions = { ...options, jsx: !jsx || jsx === "preserve" ? wanted.jsx : jsx, paths: { ...wanted.paths, ...paths } };
  writeFileSync(file, `${JSON.stringify(config, null, 2)}\n`);
  log("Set up JSX and the @/ alias in tsconfig.json");
}

/** A new Angular or Expo project has no `@/` yet, which the code of Lite imports from. The comments in the file stay. */
function addAlias(cwd, src) {
  const file = join(cwd, "tsconfig.json");
  const text = existsSync(file) ? readFileSync(file, "utf8") : "";
  if (text.includes('"@/*"')) return;
  const start = /"compilerOptions"\s*:\s*\{/;
  const paths = `"paths": { "@/*": ["./${src}*"] }`;
  // The tsconfig.json of a new React Native app only extends another one.
  if (/^\s*\{/.test(text) && !text.includes('"compilerOptions"')) {
    writeFileSync(file, text.replace("{", `{\n  "compilerOptions": { ${paths} },`));
    return log("Added the @/ alias to tsconfig.json");
  }
  if (!start.test(text) || text.includes('"paths"')) return log(`Add "@/*": ["./${src}*"] to the paths in tsconfig.json.`);
  writeFileSync(file, text.replace(start, (found) => `${found}\n    ${paths},`));
  log("Added the @/ alias to tsconfig.json");
}

/** React Native without Expo: its bundler doesn't read tsconfig.json, and Reanimated needs a Babel plugin. */
function babelConfig(cwd, src, opts) {
  const alias = `["module-resolver", { alias: { "@": "./${src.replace(/\/$/, "")}" } }]`;
  const worklets = '"react-native-worklets/plugin"';
  const file = join(cwd, "babel.config.js");
  const text = existsSync(file) ? readFileSync(file, "utf8") : "";
  if (text.includes("module-resolver") && text.includes("react-native-worklets/plugin")) return;
  install(cwd, ["babel-plugin-module-resolver", "react-native-worklets"], opts);
  // Only a config that looks like that of a new app: one with plugins of its own is for its owner to change.
  const start = /module\.exports\s*=\s*\{/;
  if (!start.test(text) || /\bplugins\b/.test(text)) return log(`Add these to the plugins in babel.config.js, the last one at the end: ${alias}, ${worklets}`);
  writeFileSync(file, text.replace(start, (found) => `${found}\n  // The worklets plugin has to stay last.\n  plugins: [${alias}, ${worklets}],`));
  log("Added the @/ alias and the plugin of react-native-worklets to babel.config.js. Start Metro once with --reset-cache.");
}

/** What a React Native app without Expo installs. Expo modules don't build there until the app is set up for them. */
function withoutExpo(deps) {
  const own = [...deps].map((dep) => (dep === "expo-clipboard" ? "@react-native-clipboard/clipboard" : dep));
  const expo = own.filter((dep) => dep.startsWith("expo-"));
  if (expo.length) log(`Not installed, because they are Expo modules: ${expo.join(", ")}. Run \`npx install-expo-modules@latest\` in your app, then \`npx expo install ${expo.join(" ")}\`.`);
  return own.filter((dep) => !expo.includes(dep));
}

/** Nuxt names every file in `components` after its path, so `button.ts` and `index.ts` would get the name of `Button.vue`. */
function nuxtConfig(cwd) {
  const name = NUXT_CONFIGS.find((f) => existsSync(join(cwd, f)));
  if (!name) return;
  const file = join(cwd, name);
  const text = readFileSync(file, "utf8");
  const setting = 'components: { dirs: [{ path: "~/components", extensions: [".vue"] }] },';
  const start = /defineNuxtConfig\(\s*\{/;
  if (text.includes(setting)) return;
  if (!start.test(text) || /\bcomponents\s*:/.test(text)) return log(`Let Nuxt read only the .vue files of your components, in ${name}: ${setting}`);
  writeFileSync(file, text.replace(start, (found) => `${found}\n  ${setting}`));
  log(`Set Nuxt up to read only .vue files as components in ${name}`);
}

function init(cwd, opts) {
  const framework = frameworkOf(cwd, opts);
  // SvelteKit keeps shared code in `src/lib`. That is `#lib` in imports since version 3, and `$lib` before.
  const kit = framework === "svelte" && Boolean(dependenciesOf(cwd)["@sveltejs/kit"]);
  const src = kit ? "src/lib/" : sourceFolder(cwd);
  const base = !kit ? "@" : readPackage(cwd).imports?.["#lib/*"] ? "#lib" : "$lib";
  const native = framework === "react-native";
  const css = native ? null : (opts.css ?? CSS_CANDIDATES.find((f) => existsSync(join(cwd, f))));
  const config = {
    $schema: "https://litedesignsystem.vercel.app/schema/config.json",
    registry: opts.registry ?? REGISTRY,
    framework,
    css: css ?? null,
    dirs: { ui: `${src}components/ui`, blocks: `${src}components/blocks`, lib: kit ? "src/lib/lite" : `${src}lib` },
    aliases: { ui: `${base}/components/ui`, blocks: `${base}/components/blocks`, lib: kit ? `${base}/lite` : "@/lib" },
  };
  writeFileSync(join(cwd, CONFIG), `${JSON.stringify(config, null, 2)}\n`);
  log(`Wrote ${CONFIG} for ${NAMES[framework]}`);
  if (native) {
    addAlias(cwd, src);
    if (!dependenciesOf(cwd).expo) babelConfig(cwd, src, opts);
    log("Lite is ready. Add components with `npx @liteds/cli add button`, then put LiteProvider from @/lib/theme around your app.");
    return;
  }
  if (css) {
    const file = join(cwd, css);
    const text = readFileSync(file, "utf8");
    if (!text.includes("@liteds/css")) {
      const line = '@import "@liteds/css";';
      const tw = text.match(/@import\s+["']tailwindcss["'];?\n?/);
      writeFileSync(file, tw ? text.replace(tw[0], `${tw[0].trimEnd()}\n${line}\n`) : `@import "tailwindcss";\n${line}\n${text}`);
      log(`Added Lite to ${css}`);
    }
  } else log('No stylesheet found: add @import "tailwindcss"; and @import "@liteds/css"; to yours.');
  if (framework === "astro") astroConfig(cwd, src);
  if (framework === "angular") addAlias(cwd, src);
  if (framework === "vue") nuxtConfig(cwd);
  install(cwd, ["@liteds/css"], opts);
  log("Lite is ready. Add components with `npx @liteds/cli add button`.");
}

/** Points the imports at the project's folders. `paths` are the files that come from the registry. */
function rewrite(content, aliases, paths) {
  return content.replace(/from "@\/(?:components\/(ui|blocks)|(lib))\/([^"]+)"/g, (_, part, lib, name) => {
    const alias = aliases[part ?? lib];
    // An import that starts with # is looked up in package.json, where TypeScript wants the name of the file itself.
    const end = alias.startsWith("#") ? [".ts", "/index.ts"].find((end) => paths.has(`${part ?? lib}/${name}${end}`)) : "";
    return `from "${alias}/${name}${end ?? ""}"`;
  });
}

async function add(cwd, names, opts) {
  if (!names.length) throw new Error("Name at least one item, e.g. `add button`.");
  const config = readConfig(cwd);
  const registry = registryOf(config, opts);
  const items = new Map();
  const queue = ["cn", ...names];
  while (queue.length) {
    const name = queue.shift();
    if (items.has(name)) continue;
    const item = await fetchItem(registry, name);
    items.set(name, item);
    queue.push(...item.registryDependencies);
  }
  const deps = new Set();
  const paths = new Set([...items.values()].flatMap((item) => item.files.map((file) => file.path)));
  for (const item of items.values()) {
    item.dependencies.forEach((d) => deps.add(d));
    for (const file of item.files) {
      const [kind, ...rest] = file.path.split("/");
      const target = resolve(cwd, config.dirs[kind], ...rest);
      const shown = join(config.dirs[kind], ...rest);
      if (existsSync(target) && !opts.overwrite) {
        log(`Kept ${shown} (exists; use --overwrite to replace)`);
        continue;
      }
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, rewrite(file.content, config.aliases, paths));
      log(`Added ${shown}`);
    }
  }
  const bare = (opts.framework ?? config.framework) === "react-native" && !dependenciesOf(cwd).expo;
  install(cwd, bare ? withoutExpo(deps) : [...deps], opts);
}

async function list(cwd, opts) {
  const registry = registryOf(existsSync(join(cwd, CONFIG)) ? readConfig(cwd) : {}, opts);
  const index = await fetchItem(registry, "index");
  for (const type of ["component", "block"]) {
    log(`\n${type === "component" ? "Components" : "Blocks"}:`);
    log(index.items.filter((i) => i.type === type).map((i) => `  ${i.name}`).join("\n"));
  }
}

const opts = parse(process.argv.slice(2));
const [command, ...rest] = opts._;
const cwd = resolve(opts.cwd ?? process.cwd());
try {
  if (opts.help || !command) log(HELP);
  else if (command === "init") init(cwd, opts);
  else if (command === "add") await add(cwd, rest, opts);
  else if (command === "list") await list(cwd, opts);
  else throw new Error(`Unknown command "${command}".\n\n${HELP}`);
} catch (error) {
  process.stderr.write(`${error.message}\n`);
  process.exit(1);
}
