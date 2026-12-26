/**
 * Builds the @liteds/* packages into packages/<name>/dist (git-ignored): the token packages and css from tokens/*.json and
 * src/styles/, react from src/components/ui (compiled with tsc), vue from packages/vue/src (Vite and vue-tsc), astro from
 * packages/astro/src (the `.astro` files as they are, the rest with tsc), angular from packages/angular/src
 * (ngc), react-native from packages/react-native/src (tsc of its gallery app). The CLI needs no build. Publish with
 * `npm publish packages/<name>` (dist-tag `next`).
 */
const { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } = require("node:fs");
const { dirname, join, relative } = require("node:path");
const { execFileSync } = require("node:child_process");
const { ROOT, buildCss, buildSwift, buildKotlin, buildXaml, buildReactNative } = require("./build-tokens.js");
const { PACKAGES } = require("./package-version.js");
const { compileAngular } = require("./build-angular.js");

const P = (...p) => join(ROOT, "packages", ...p);
const fresh = (dir) => {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
};
const write = (file, text) => {
  mkdirSync(join(file, ".."), { recursive: true });
  writeFileSync(file, text);
};

/** Plain CSS variables: the Tailwind `@theme` block becomes `:root`, without Tailwind's reset line. */
function plainCss(tailwindCss) {
  return tailwindCss.replace(/@theme \{\n {2}--\*: initial;\n\n?/, ":root {\n");
}

function tokens() {
  const dist = P("tokens", "dist");
  fresh(dist);
  const css = buildCss();
  write(join(dist, "tailwind.css"), css);
  write(join(dist, "tokens.css"), plainCss(css));
  const all = {};
  for (const f of readdirSync(join(ROOT, "tokens")).filter((f) => f.endsWith(".json"))) {
    cpSync(join(ROOT, "tokens", f), join(dist, "json", f));
    all[f.replace(/\.json$/, "")] = JSON.parse(readFileSync(join(ROOT, "tokens", f), "utf8"));
  }
  write(join(dist, "tokens.json"), `${JSON.stringify(all, null, 2)}\n`);
  write(join(dist, "native", "LiteTokens.swift"), buildSwift());
  write(join(dist, "native", "LiteTokens.kt"), buildKotlin());
  write(join(dist, "native", "LiteTokens.xaml"), buildXaml());
}

function reactNative() {
  const dist = P("tokens-react-native", "dist");
  fresh(dist);
  const files = buildReactNative();
  for (const [name, text] of Object.entries(files)) write(join(dist, name), text);
  // The same types for `require` (TypeScript reads a .d.cts as CommonJS).
  write(join(dist, "index.d.cts"), files["index.d.ts"]);
}

function css() {
  const dist = P("css", "dist");
  fresh(dist);
  const lite = readFileSync(join(ROOT, "src/styles/lite.css"), "utf8");
  write(join(dist, "index.css"), lite.replace('@import "./tokens.css";', '@import "@liteds/tokens/tailwind.css";'));
}

function react() {
  const stage = P("react", ".stage");
  const dist = P("react", "dist");
  fresh(stage);
  fresh(dist);
  const ui = join(ROOT, "src/components/ui");
  const files = readdirSync(ui).filter((f) => /\.tsx?$/.test(f));
  const fix = (text) =>
    text
      .replace(/from "@\/lib\/cn"/g, 'from "./cn.js"')
      .replace(/from "@\/components\/ui\/([^"]+)"/g, 'from "./$1.js"')
      .replace(/from "\.\/([^".]+)"/g, 'from "./$1.js"');
  for (const f of files) write(join(stage, f), fix(readFileSync(join(ui, f), "utf8")));
  write(join(stage, "cn.ts"), fix(readFileSync(join(ROOT, "src/lib/cn.ts"), "utf8")));
  write(join(stage, "token-names.ts"), readFileSync(join(ROOT, "src/lib/token-names.ts"), "utf8"));
  const names = [...files.map((f) => f.replace(/\.tsx?$/, "")), "cn"].sort();
  write(join(stage, "index.ts"), names.map((n) => `export * from "./${n}.js";`).join("\n") + "\n");
  write(
    join(stage, "tsconfig.json"),
    JSON.stringify({
      compilerOptions: {
        target: "ES2020",
        lib: ["dom", "dom.iterable", "esnext"],
        module: "esnext",
        moduleResolution: "bundler",
        jsx: "react-jsx",
        strict: true,
        skipLibCheck: true,
        declaration: true,
        outDir: dist,
        rootDir: stage,
        types: [],
        typeRoots: [join(ROOT, "node_modules/@types")],
      },
      include: [join(stage, "*.ts"), join(stage, "*.tsx")],
    }),
  );
  execFileSync(join(ROOT, "node_modules/.bin/tsc"), ["-p", join(stage, "tsconfig.json")], { stdio: "inherit" });
  rmSync(stage, { recursive: true, force: true });
}

/** One module per source file, so a project only bundles what it imports; every npm package stays an import. */
async function vue() {
  const root = P("vue");
  const src = join(root, "src");
  const dist = join(root, "dist");
  const stage = join(root, ".stage");
  fresh(dist);
  fresh(stage);
  for (const folder of ["ui", "lib"]) cpSync(join(src, folder), join(stage, folder), { recursive: true });
  const names = readdirSync(join(stage, "ui")).sort();
  write(join(stage, "index.ts"), [...names.map((n) => `export * from "./ui/${n}";`), 'export * from "./lib/cn";', ""].join("\n"));

  const { build } = await import("vite");
  const { default: plugin } = await import("@vitejs/plugin-vue");
  await build({
    configFile: false,
    logLevel: "warn",
    root,
    plugins: [plugin()],
    resolve: { alias: { "@/lib": join(stage, "lib"), "@/components": stage } },
    build: {
      outDir: dist,
      emptyOutDir: false,
      minify: false,
      target: "es2022",
      lib: { entry: [join(stage, "index.ts"), ...names.map((n) => join(stage, "ui", n, "index.ts"))], formats: ["es"] },
      rollupOptions: {
        external: (id) => !/^[./@]|^\0/.test(id) || /^@(?!\/)/.test(id),
        output: { preserveModules: true, preserveModulesRoot: stage, entryFileNames: "[name].js" },
      },
    },
  });

  const config = JSON.parse(readFileSync(join(root, "tsconfig.json"), "utf8"));
  Object.assign(config.compilerOptions, {
    noEmit: false,
    declaration: true,
    emitDeclarationOnly: true,
    outDir: dist,
    rootDir: stage,
    paths: { "@/lib/*": ["./lib/*"], "@/components/*": ["./*"] },
  });
  write(join(stage, "tsconfig.json"), JSON.stringify({ ...config, include: ["**/*.ts", "**/*.vue"] }));
  execFileSync(join(ROOT, "node_modules/.bin/vue-tsc"), ["-p", join(stage, "tsconfig.json")], { stdio: "inherit" });
  // The aliases mean nothing outside this repo, and Node-style resolution wants whole file names.
  for (const file of readdirSync(dist, { recursive: true }).filter((f) => f.endsWith(".d.ts"))) {
    const at = join(dist, file);
    const full = (spec) => {
      const target = spec.startsWith("@/lib/")
        ? join(dist, "lib", spec.slice(6))
        : spec.startsWith("@/components/")
          ? join(dist, spec.slice(13))
          : join(dirname(at), spec);
      const path = relative(dirname(at), existsSync(`${target}.d.ts`) ? target : join(target, "index")).replaceAll("\\", "/");
      return `${path.startsWith(".") ? "" : "./"}${path}.js`;
    };
    const text = readFileSync(at, "utf8");
    writeFileSync(at, text.replace(/((?:from |import\(|import )")((?:\.\.?\/|@\/)[^"]+)(")/g, (_, a, spec, b) => a + full(spec) + b));
  }
  rmSync(stage, { recursive: true, force: true });
}

/** Svelte components are compiled in the project that uses them: only the paths change, and TypeScript files become JavaScript. */
async function svelte() {
  const ts = require("typescript");
  const root = P("svelte");
  const dist = join(root, "dist");
  const stage = join(root, ".stage");
  fresh(dist);
  fresh(stage);
  for (const folder of ["ui", "lib"]) cpSync(join(root, "src", folder), join(stage, folder), { recursive: true });
  const names = readdirSync(join(stage, "ui")).sort();
  write(join(stage, "index.ts"), [...names.map((n) => `export * from "./ui/${n}";`), 'export * from "./lib/cn";', ""].join("\n"));

  for (const file of readdirSync(stage, { recursive: true }).filter((f) => /\.(ts|svelte)$/.test(f))) {
    const at = join(stage, file);
    // The aliases mean nothing outside this repo, and Node-style resolution wants whole file names.
    const full = (spec) => {
      const target = spec.startsWith("@/lib/")
        ? join(stage, "lib", spec.slice(6))
        : spec.startsWith("@/components/")
          ? join(stage, spec.slice(13))
          : join(dirname(at), spec);
      const found = existsSync(`${target}.ts`) ? `${target}.js` : existsSync(join(target, "index.ts")) ? join(target, "index.js") : target;
      const path = relative(dirname(at), found).replaceAll("\\", "/");
      return path.startsWith(".") ? path : `./${path}`;
    };
    const text = readFileSync(at, "utf8").replace(
      /((?:from |import\(|import )")((?:\.\.?\/|@\/)[^"]+)(")/g,
      (_, a, spec, b) => a + full(spec) + b,
    );
    writeFileSync(at, text);
    if (file.endsWith(".svelte")) write(join(dist, file), text);
    else {
      const compilerOptions = { target: "ES2022", module: "ESNext", verbatimModuleSyntax: true };
      write(join(dist, file.replace(/\.ts$/, ".js")), ts.transpileModule(text, { compilerOptions }).outputText);
    }
  }

  const config = JSON.parse(readFileSync(join(root, "tsconfig.json"), "utf8"));
  delete config.compilerOptions.paths;
  write(join(stage, "tsconfig.json"), JSON.stringify({ ...config, include: ["**/*.ts", "**/*.svelte"] }));
  const { emitDts } = require("svelte2tsx");
  await emitDts({
    libRoot: stage,
    svelteShimsPath: require.resolve("svelte2tsx/svelte-shims-v4.d.ts"),
    declarationDir: dist,
    tsconfig: join(stage, "tsconfig.json"),
  });
  // `emitDts` only warns about a file it can write no types for.
  const bare = readdirSync(dist, { recursive: true }).filter((f) => /\.(js|svelte)$/.test(f) && !existsSync(join(dist, `${f.replace(/\.js$/, "")}.d.ts`)));
  if (bare.length > 0) throw new Error(`No types for ${bare.join(", ")}`);
  rmSync(stage, { recursive: true, force: true });
}

/** Astro compiles `.astro` files in the project that uses them, so they ship as they are; the scripts and Preact parts are compiled. */
function astro() {
  const root = P("astro");
  const dist = join(root, "dist");
  const stage = join(root, ".stage");
  fresh(dist);
  fresh(stage);
  for (const folder of ["ui", "lib"]) cpSync(join(root, "src", folder), join(stage, folder), { recursive: true });
  const names = readdirSync(join(stage, "ui")).sort();
  write(join(stage, "index.ts"), [...names.map((n) => `export * from "./ui/${n}";`), 'export * from "./lib/cn";', 'export { html } from "./lib/content";', ""].join("\n"));

  const config = JSON.parse(readFileSync(join(root, "tsconfig.json"), "utf8"));
  Object.assign(config.compilerOptions, {
    noEmit: false,
    allowImportingTsExtensions: false,
    declaration: true,
    outDir: dist,
    rootDir: stage,
    paths: { "@/lib/*": ["./lib/*"], "@/components/*": ["./*"] },
  });
  write(join(stage, "tsconfig.json"), JSON.stringify({ ...config, include: ["**/*.ts", "**/*.tsx"] }));
  // `tsc` can't read them; the editor and `astro check` of a project can.
  write(join(stage, "astro.d.ts"), 'declare module "*.astro" {\n  const Component: (props: Record<string, unknown>) => unknown;\n  export default Component;\n}\n');
  execFileSync(join(ROOT, "node_modules/.bin/tsc"), ["-p", join(stage, "tsconfig.json")], { stdio: "inherit" });

  for (const file of readdirSync(stage, { recursive: true }).filter((f) => f.endsWith(".astro"))) cpSync(join(stage, file), join(dist, file));
  // The aliases mean nothing outside this repo, and Node-style resolution wants whole file names.
  for (const file of readdirSync(dist, { recursive: true }).filter((f) => /\.(astro|js|d\.ts)$/.test(f))) {
    const at = join(dist, file);
    const full = (spec) => {
      const target = spec.startsWith("@/") ? join(dist, spec.replace(/^@\/(components\/)?/, "")) : join(dirname(at), spec);
      const found = [target, `${target}.js`, join(target, "index.js")].find((path) => /\.(astro|js)$/.test(path) && existsSync(path));
      if (!found) throw new Error(`${file}: "${spec}" is not in the package`);
      const path = relative(dirname(at), found).replaceAll("\\", "/");
      return path.startsWith(".") ? path : `./${path}`;
    };
    const text = readFileSync(at, "utf8");
    writeFileSync(at, text.replace(/((?:from |import\(|import )")((?:\.\.?\/|@\/)[^"]+)(")/g, (_, a, spec, b) => a + full(spec) + b));
  }
  rmSync(stage, { recursive: true, force: true });
}

/** Partly compiled, as Angular asks of libraries: the Angular of the project finishes it. */
function angular() {
  compileAngular({ dist: P("angular", "dist"), stage: P("angular", ".stage"), folders: ["ui", "lib"], mode: "partial", index: true });
  rmSync(P("angular", ".stage"), { recursive: true, force: true });
}

/** Components that need a package most apps don't have, so they are imported on their own: `@liteds/react-native/video-player`. */
const NATIVE_ALONE = ["audio-player", "video-player", "web-preview"];

/** The source as plain JavaScript. Metro and Babel of the app do the rest, the worklets of Reanimated too. */
function reactNativeComponents() {
  const root = P("react-native");
  const dist = join(root, "dist");
  const stage = join(root, ".stage");
  // React Native and the libraries it is compiled against live in the gallery app, with a lockfile of their own.
  if (!existsSync(join(root, "gallery/node_modules/react-native"))) execFileSync("npm", ["ci"], { cwd: join(root, "gallery"), stdio: "inherit" });
  fresh(dist);
  fresh(stage);
  // Without file extensions, so that Metro finds `web-view.web.js` for the web.
  const fix = (text) => text.replace(/from "@\/lib\//g, 'from "../lib/').replace(/from "@\/components\/ui\//g, 'from "../ui/');
  for (const folder of ["ui", "lib"])
    for (const file of readdirSync(join(root, "src", folder))) write(join(stage, folder, file), fix(readFileSync(join(root, "src", folder, file), "utf8")));
  const names = readdirSync(join(stage, "ui")).map((f) => f.replace(/\.tsx?$/, "")).filter((name) => !NATIVE_ALONE.includes(name)).sort();
  write(join(stage, "index.ts"), ['export * from "./lib/theme";', ...names.map((n) => `export * from "./ui/${n}";`), ""].join("\n"));
  const { compilerOptions } = JSON.parse(readFileSync(join(root, "tsconfig.json"), "utf8"));
  Object.assign(compilerOptions, { noEmit: false, declaration: true, outDir: dist, rootDir: stage, types: ["node"], paths: {} });
  write(join(stage, "tsconfig.json"), JSON.stringify({ compilerOptions, include: ["**/*.ts", "**/*.tsx"] }));
  execFileSync(join(root, "gallery/node_modules/.bin/tsc"), ["-p", join(stage, "tsconfig.json")], { stdio: "inherit" });
  rmSync(stage, { recursive: true, force: true });
}

module.exports = { plainCss, tokens, reactNative, css, react, vue, svelte, astro, angular, reactNativeComponents };

async function main() {
  tokens();
  reactNative();
  css();
  react();
  await vue();
  await svelte();
  astro();
  angular();
  reactNativeComponents();
  // The license travels with every package (git-ignored copies).
  for (const name of PACKAGES) cpSync(join(ROOT, "LICENSE"), P(name, "LICENSE"));
  console.log("Built @liteds/tokens, tokens-react-native, css, react, vue, svelte, astro, angular and react-native into packages/*/dist");
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
