import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Framework } from "@/lib/frameworks";
import { SITE } from "@/lib/site";

/**
 * The Lite registry: every component, block and the `cn` helper as one JSON item, plus an index. Read at build time
 * only; `@liteds/cli add` installs them. React is at `/r/<name>.json`, every other framework at
 * `/r/<framework>/<name>.json`, with the same item names. Imports keep the `@/components/ui/`, `@/components/blocks/`
 * and `@/lib/` aliases; the CLI maps them to the project's own folders (`lite.json`).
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
export const REGISTRY_SCHEMA = `${SITE.url}/schema/registry.json`;

type Source = {
  ui: string;
  blocks: string;
  lib: string;
  /** The package.json whose `dependencies` give the versions. The framework itself is never one of them. */
  pkg: string;
  /** Source files. A component is one file, or a folder that holds all its files. */
  code: RegExp;
  /** The file of a block, without its extension. Other files in the folder go with the blocks that import them. */
  blockFile: (name: string) => string;
};

/** Where the code of each framework is. A new framework needs one entry here and one in the CLI. */
const SOURCES = {
  react: {
    ui: "src/components/ui",
    blocks: "src/components/blocks",
    lib: "src/lib",
    pkg: "package.json",
    code: /\.tsx?$/,
    blockFile: (name) => name,
  },
  vue: {
    ui: "packages/vue/src/ui",
    blocks: "packages/vue/src/blocks",
    lib: "packages/vue/src/lib",
    pkg: "packages/vue/package.json",
    code: /\.(vue|ts)$/,
    blockFile: (name) => name.replace(/(^|-)(.)/g, (_, dash, letter: string) => letter.toUpperCase()),
  },
} satisfies Record<Framework, Source>;



const FRAMEWORK_PACKAGES = ["react", "react-dom"];
/** The files of `src/lib` that go with React code; the `lib` folder of another framework holds nothing else. */
const REACT_LIB = ["cn.ts", "token-names.ts"];

const nameOf = (file: string) => file.replace(/\.\w+$/, "");
const imports = (content: string) => [...content.matchAll(/from\s+"([^"]+)"/g)].map((m) => m[1]);

type File = RegistryItem["files"][number];

const built = new Map<Framework, RegistryItem[]>();

/** Every registry item, `cn` first. Block names are prefixed (`block-sign-in`) so they never clash with components. */
export function getRegistry(framework: Framework = "react"): RegistryItem[] {
  // The files don't change during a build, which asks for this once per item.
  const items = (process.env.NODE_ENV === "production" && built.get(framework)) || readRegistry(framework);
  built.set(framework, items);
  return items;
}

function readRegistry(framework: Framework): RegistryItem[] {
  const source: Source = SOURCES[framework];
  const pkg = JSON.parse(readFileSync(join(/*turbopackIgnore: true*/ ROOT, source.pkg), "utf8")) as { dependencies: Record<string, string> };
  const list = (folder: string) => readdirSync(join(/*turbopackIgnore: true*/ ROOT, folder)).sort();
  const codeIn = (folder: string) => list(folder).filter((f) => source.code.test(f));
  const file = (kind: "ui" | "blocks" | "lib", path: string): File => ({
    path: `${kind}/${path}`,
    content: readFileSync(join(/*turbopackIgnore: true*/ ROOT, source[kind], path), "utf8"),
  });

  const item = (type: RegistryType, name: string, files: File[]): RegistryItem => {
    const deps = new Set<string>();
    const items = new Set<string>();
    const own = new Set(files.map((f) => nameOf(f.path)));
    for (const { path, content } of files) {
      const folder = path.split("/").slice(0, -1);
      for (const spec of imports(content)) {
        if (spec.startsWith("@/lib/")) items.add("cn");
        else if (spec.startsWith("@/components/ui/")) items.add(spec.split("/")[3]);
        else if (spec.startsWith(".")) {
          const target = join(...folder, spec);
          const [kind, first] = target.split("/");
          if (own.has(target) || own.has(nameOf(target)) || type === "lib") continue;
          items.add(kind === "blocks" ? `block-${first}` : first);
        } else if (!spec.startsWith("@/")) {
          const root = spec.split("/").slice(0, spec.startsWith("@") ? 2 : 1).join("/");
          if (!FRAMEWORK_PACKAGES.includes(root) && pkg.dependencies[root]) deps.add(`${root}@${pkg.dependencies[root]}`);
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
  };

  const lib = framework === "react" ? REACT_LIB : codeIn(source.lib);
  const ui = list(source.ui)
    .filter((entry) => !entry.startsWith("__"))
    .map((entry) =>
      source.code.test(entry)
        ? item("component", nameOf(entry), [file("ui", entry)])
        : item("component", entry, codeIn(`${source.ui}/${entry}`).map((f) => file("ui", `${entry}/${f}`))),
    );

  // The blocks have the same names in every framework: those of the React files.
  const blockFiles = codeIn(source.blocks);
  const names = codeOf(SOURCES.react.blocks).filter((name) => blockFiles.some((f) => nameOf(f) === source.blockFile(name)));
  const main = new Set(names.map((name) => source.blockFile(name)));
  const blocks = names.map((name) => {
    const files: File[] = [];
    const queue = [source.blockFile(name)];
    for (const wanted of queue) {
      for (const f of blockFiles.filter((f) => nameOf(f) === wanted && !files.some((have) => have.path === `blocks/${f}`))) {
        const added = file("blocks", f);
        files.push(added);
        queue.push(
          ...imports(added.content)
            .filter((spec) => spec.startsWith("./"))
            .map((spec) => spec.slice(2).replace(source.code, ""))
            .filter((other) => !main.has(other)),
        );
      }
    }
    return item("block", `block-${name}`, files);
  });

  return [item("lib", "cn", lib.map((f) => file("lib", f))), ...ui, ...blocks];
}

/** The names of the code files in a folder of React blocks. */
const codeOf = (folder: string) =>
  readdirSync(join(/*turbopackIgnore: true*/ ROOT, folder))
    .filter((f) => SOURCES.react.code.test(f) && !f.startsWith("index."))
    .map(nameOf)
    .sort();

/** The index of a framework: names and types only. */
export function getRegistryIndex(framework: Framework = "react") {
  return {
    $schema: REGISTRY_SCHEMA,
    name: "lite",
    framework,
    homepage: SITE.url,
    items: getRegistry(framework).map(({ name, type, registryDependencies }) => ({ name, type, registryDependencies })),
  };
}
