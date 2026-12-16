import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { SITE } from "@/lib/site";

/**
 * The Lite registry: every component (`src/components/ui`), block (`src/components/blocks`) and the `cn` helper as
 * one JSON item at `/r/<name>.json`, plus `/r/index.json`. Read at build time only; `@liteds/cli add` installs them.
 * Imports keep the `@/components/ui/`, `@/components/blocks/` and `@/lib/` aliases; the CLI maps them to the
 * project's own folders (`lite.json`).
 */
export type RegistryType = "lib" | "component" | "block";

export type RegistryItem = {
  $schema: string;
  name: string;
  type: RegistryType;
  /** npm packages the files import. */
  dependencies: string[];
  /** Other Lite registry items the files import. */
  registryDependencies: string[];
  files: { path: string; content: string }[];
};

const ROOT = process.cwd();
const UI = join(ROOT, "src/components/ui");
const BLOCKS = join(ROOT, "src/components/blocks");
export const REGISTRY_SCHEMA = `${SITE.url}/schema/registry.json`;

const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")) as {
  dependencies: Record<string, string>;
};

const sources = (dir: string) =>
  readdirSync(dir)
    .filter((f) => /\.tsx?$/.test(f) && !f.startsWith("index."))
    .sort();

const nameOf = (file: string) => file.replace(/\.tsx?$/, "");

function imports(content: string) {
  return [...content.matchAll(/from\s+"([^"]+)"/g)].map((m) => m[1]);
}

function item(type: RegistryType, files: { path: string; content: string }[], name: string): RegistryItem {
  const deps = new Set<string>();
  const items = new Set<string>();
  for (const file of files) {
    for (const spec of imports(file.content)) {
      if (spec.startsWith("@/lib/")) items.add("cn");
      else if (spec.startsWith("@/components/ui/")) items.add(spec.slice("@/components/ui/".length));
      else if (spec.startsWith("./")) items.add(type === "block" ? `block-${spec.slice(2)}` : spec.slice(2));
      else if (!spec.startsWith(".") && !spec.startsWith("@/")) {
        const root = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0];
        if (root !== "react" && root !== "react-dom" && pkg.dependencies[root]) deps.add(`${root}@${pkg.dependencies[root]}`);
      }
    }
  }
  items.delete(name);
  if (type === "lib") items.clear();
  return {
    $schema: REGISTRY_SCHEMA,
    name,
    type,
    dependencies: [...deps].sort(),
    registryDependencies: [...items].sort(),
    files,
  };
}

const read = (dir: string, file: string) => readFileSync(join(dir, file), "utf8");

/** Every registry item, `cn` first. Block names are prefixed (`block-sign-in`) so they never clash with components. */
export function getRegistry(): RegistryItem[] {
  const cn = item(
    "lib",
    ["cn.ts", "token-names.ts"].map((f) => ({ path: `lib/${f}`, content: read(join(ROOT, "src/lib"), f) })),
    "cn",
  );
  const ui = sources(UI).map((f) => item("component", [{ path: `ui/${f}`, content: read(UI, f) }], nameOf(f)));
  const blocks = sources(BLOCKS).map((f) =>
    item("block", [{ path: `blocks/${f}`, content: read(BLOCKS, f) }], `block-${nameOf(f)}`),
  );
  return [cn, ...ui, ...blocks];
}

/** `/r/index.json`: names and types only. */
export function getRegistryIndex() {
  return {
    $schema: REGISTRY_SCHEMA,
    name: "lite",
    homepage: SITE.url,
    items: getRegistry().map(({ name, type, registryDependencies }) => ({ name, type, registryDependencies })),
  };
}
