#!/usr/bin/env node
// Lite CLI: `init` sets a project up for Lite, `add` copies components and blocks from the Lite registry into it,
// `list` shows what the registry has. No dependencies: Node 20+ built-ins only.
import { execSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const REGISTRY = "https://litedesignsystem.vercel.app/r";
const CONFIG = "lite.json";
const CSS_CANDIDATES = ["src/app/globals.css", "app/globals.css", "src/index.css", "src/styles.css", "src/styles/globals.css"];
const HELP = `Lite CLI

Usage:
  npx @liteds/cli init              Set this project up for Lite (lite.json, @liteds/css)
  npx @liteds/cli add <name...>     Add components or blocks (e.g. add button card block-sign-in)
  npx @liteds/cli list              List everything in the registry

Options:
  --cwd <dir>        Project folder (default: the current folder)
  --registry <url>   Registry URL or folder (default: ${REGISTRY})
  --css <file>       Stylesheet that imports Tailwind (init)
  --overwrite        Replace files that already exist (add)
  --no-install       Skip installing npm packages`;

function parse(argv) {
  const opts = { _: [], install: true, overwrite: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--overwrite") opts.overwrite = true;
    else if (a === "--no-install") opts.install = false;
    else if (a === "--cwd" || a === "--registry" || a === "--css") opts[a.slice(2)] = argv[++i];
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
  const cmd = `${packageManager(cwd)} ${deps.join(" ")}`;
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

function init(cwd, opts) {
  const src = existsSync(join(cwd, "src")) ? "src/" : "";
  const css = opts.css ?? CSS_CANDIDATES.find((f) => existsSync(join(cwd, f)));
  const config = {
    $schema: "https://litedesignsystem.vercel.app/schema/config.json",
    registry: opts.registry ?? REGISTRY,
    css: css ?? null,
    dirs: { ui: `${src}components/ui`, blocks: `${src}components/blocks`, lib: `${src}lib` },
    aliases: { ui: "@/components/ui", blocks: "@/components/blocks", lib: "@/lib" },
  };
  writeFileSync(join(cwd, CONFIG), `${JSON.stringify(config, null, 2)}\n`);
  log(`Wrote ${CONFIG}`);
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
  install(cwd, ["@liteds/css@next"], opts);
  log("Lite is ready. Add components with `npx @liteds/cli add button`.");
}

function rewrite(content, aliases) {
  return content
    .replaceAll('from "@/components/ui/', `from "${aliases.ui}/`)
    .replaceAll('from "@/components/blocks/', `from "${aliases.blocks}/`)
    .replaceAll('from "@/lib/', `from "${aliases.lib}/`);
}

async function add(cwd, names, opts) {
  if (!names.length) throw new Error("Name at least one item, e.g. `add button`.");
  const config = readConfig(cwd);
  const registry = opts.registry ?? config.registry;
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
      writeFileSync(target, rewrite(file.content, config.aliases));
      log(`Added ${shown}`);
    }
  }
  install(cwd, [...deps], opts);
}

async function list(cwd, opts) {
  const registry = opts.registry ?? (existsSync(join(cwd, CONFIG)) ? readConfig(cwd).registry : REGISTRY);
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
