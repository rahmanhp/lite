import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { FRAMEWORK_IDS, type Framework } from "@/lib/frameworks";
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
  /** npm packages the files import, with their version. Those of React Native have none: it depends on the app (Expo). */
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
  /** Items of their own for parts of `lib` and of a component folder that not every project needs, by path. */
  split?: Record<string, RegExp>;
  /** Packages that another one needs beside it. */
  needs?: Record<string, string[]>;
};

const pascal = (name: string) => name.replace(/(^|-)(.)/g, (_, dash, letter: string) => letter.toUpperCase());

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
    blockFile: pascal,
  },
  astro: {
    ui: "packages/astro/src/ui",
    blocks: "packages/astro/src/blocks",
    lib: "packages/astro/src/lib",
    pkg: "packages/astro/package.json",
    code: /\.(astro|tsx?)$/,
    blockFile: pascal,
    // Preact comes only with the components that keep state in it.
    split: {
      "lib-preact": /^lib\/(icon|id|props|island|primitives)(\/|$)/,
      "lib-parts": /^lib\/parts(\/|$)/,
      "lib-browser": /^lib\/browser(\/|$)/,
      "lib-astro": /^lib\/(?!cn$|token-names$)/,
      "$1-preact": /^ui\/([^/]+)\/preact$/,
    },
  },
  svelte: {
    ui: "packages/svelte/src/ui",
    blocks: "packages/svelte/src/blocks",
    lib: "packages/svelte/src/lib",
    pkg: "packages/svelte/package.json",
    code: /\.(svelte|ts)$/,
    blockFile: (name) => name.replace(/(^|-)(.)/g, (_, dash, letter: string) => letter.toUpperCase()),
  },
  angular: {
    ui: "packages/angular/src/ui",
    blocks: "packages/angular/src/blocks",
    lib: "packages/angular/src/lib",
    pkg: "packages/angular/package.json",
    code: /\.ts$/,
    blockFile: (name) => name,
  },
  "react-native": {
    ui: "packages/react-native/src/ui",
    blocks: "packages/react-native/src/blocks",
    lib: "packages/react-native/src/lib",
    pkg: "packages/react-native/package.json",
    code: /\.tsx?$/,
    blockFile: (name) => name,
    // Every component needs the theme. The rest comes with the components that use it, and so do its packages.
    split: { "lib-$1": /^lib\/(?!theme$)([^/.]+)/ },
    needs: {
      "react-native-reanimated": ["react-native-worklets"],
      "@liteds/icons-react-native": ["react-native-svg"],
    },
  },
} satisfies Record<Framework, Source>;

const FRAMEWORK_PACKAGES = ["react", "react-dom", "react-native", "astro"];
/** The files of `src/lib` that go with React code; the `lib` folder of another framework holds nothing else. */
const REACT_LIB = ["cn.ts", "token-names.ts"];

const nameOf = (file: string) => file.replace(/\.\w+$/, "");
/** Everything a file imports. `require` counts for packages only. */
const imports = (content: string) => [...content.matchAll(/(?:from|import)\s+"([^"]+)"|require\("([^."][^"]*)"\)/g)].map((m) => m[1] ?? m[2]);

/** Only for a React Native app without Expo: there the CLI installs it instead of `expo-clipboard`. */
const BARE_CLIPBOARD = "@react-native-clipboard/clipboard";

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
  const pkg = JSON.parse(readFileSync(join(/*turbopackIgnore: true*/ ROOT, source.pkg), "utf8")) as {
    dependencies: Record<string, string>;
    peerDependencies?: Record<string, string>;
  };
  const addPackage = (deps: Set<string>, name: string) => {
    if (FRAMEWORK_PACKAGES.includes(name) || name === BARE_CLIPBOARD) return;
    if (pkg.dependencies[name]) deps.add(`${name}@${pkg.dependencies[name]}`);
    else if (source.needs && pkg.peerDependencies?.[name]) deps.add(name);
    for (const other of source.needs?.[name] ?? []) addPackage(deps, other);
  };
  const list = (folder: string, recursive = false) =>
    readdirSync(join(/*turbopackIgnore: true*/ ROOT, folder), { recursive }).map((entry) => String(entry).replaceAll("\\", "/")).sort();
  const codeIn = (folder: string) => list(folder, true).filter((f) => source.code.test(f));
  /** The item a file belongs to: `lib/cn` to `cn`, `ui/button/button` to `button`. */
  const itemOf = (path: string) => {
    const [kind, first] = path.split("/");
    for (const [name, files] of Object.entries(source.split ?? {})) {
      const match = files.exec(path);
      if (match) return name.replace("$1", match[1]);
    }
    return kind === "lib" ? "cn" : kind === "blocks" ? `block-${first}` : first;
  };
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
        if (/^(@\/lib\/|@\/components\/|\.)/.test(spec)) {
          const target = spec.startsWith(".") ? join(...folder, spec) : spec.replace(/^@\/(components\/)?/, "");
          if (!own.has(target) && !own.has(nameOf(target))) items.add(itemOf(nameOf(target)));
        } else if (!spec.startsWith("@/")) {
          const root = spec.split("/").slice(0, spec.startsWith("@") ? 2 : 1).join("/");
          addPackage(deps, root);
        }
      }
    }
    items.delete(name);
    return {
      $schema: REGISTRY_SCHEMA,
      name,
      type,
      dependencies: [...deps].sort(),
      registryDependencies: [...items].sort(),
      files,
    };
  };

  /** Files as items, each file with the item it belongs to. */
  const group = (type: RegistryType, kind: "ui" | "lib", paths: string[]) => {
    const groups = new Map<string, File[]>();
    for (const path of paths) {
      const name = itemOf(`${kind}/${nameOf(path)}`);
      groups.set(name, [...(groups.get(name) ?? []), file(kind, path)]);
    }
    // A part of a component that has an item of its own is no component to choose.
    return [...groups]
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([name, files]) => item(kind === "ui" && !components.has(name) ? "lib" : type, name, files));
  };
  const components = new Set(list(source.ui).map(nameOf));
  const lib = group("lib", "lib", framework === "react" ? REACT_LIB : codeIn(source.lib));
  const ui = group("component", "ui", codeIn(source.ui).filter((path) => !path.includes("__")));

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

  return [...lib, ...ui, ...blocks];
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

const withItem = new Map<string, Framework[]>();

/** The frameworks that have an item, in tab order: all of them, except that React Native leaves some out. */
export function frameworksWith(name: string): Framework[] {
  const found = withItem.get(name) ?? FRAMEWORK_IDS.filter((id) => id !== "react-native" || getRegistry(id).some((item) => item.name === name));
  withItem.set(name, found);
  return found;
}
