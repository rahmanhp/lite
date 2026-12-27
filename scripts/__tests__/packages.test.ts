import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { FRAMEWORK_IDS } from "../../src/lib/frameworks";
import { getRegistry, getRegistryIndex } from "../../src/lib/registry";
import { nativePropsFile, readNativeProps } from "../build-react-native-props";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { plainCss } = require("../build-packages.js");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { writeVersion } = require("../package-version.js");

const ROOT = join(__dirname, "../..");
const pkg = (name: string) => JSON.parse(readFileSync(join(ROOT, "packages", name, "package.json"), "utf8"));

/**
 * What Lite for React Native leaves out: only a website, a wide screen or a pointer has a use for it. The helper files of
 * React are in it too, because React Native has its own.
 */
const NOT_ON_A_PHONE = (
  "audio-level breadcrumb chart-parts chart-utils command countries data-table data-utils device-mock dock " +
  "effect-utils emoji-data fade-mask floating-toolbar hover-card input-utils kbd magnetic-button media-controls " +
  "nav-drawer navigation-menu overlay-styles page-nav progressive-blur resizable ripple-button scroll-area " +
  "sidebar spotlight-card tilt-card tooltip workflow-canvas block-about-team block-animated-hero block-api-keys " +
  "block-app-download block-audit-log block-bento-features block-blog-list block-call-to-action block-changelog " +
  "block-cohort-retention block-column-chooser block-command-palette block-contact block-cookie-consent " +
  "block-csv-import block-document-review block-editable-sheet block-expandable-table block-feature-grid " +
  "block-hero block-integrations block-invoice-table block-logo-wall block-newsletter block-numbers-section " +
  "block-plan-comparison block-project-timeline block-roles-permissions block-saved-views block-site-footer " +
  "block-site-header block-testimonials block-waitlist block-workflow-builder"
).split(" ");

describe("@liteds/* packages", () => {
  it("share the website version and depend on each other at it", () => {
    const v = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")).version;
    for (const n of ["tokens", "tokens-react-native", "css", "react", "vue", "svelte", "angular", "react-native", "cli"]) expect(pkg(n).version).toBe(v);
    expect(pkg("css").dependencies["@liteds/tokens"]).toBe(v);
    expect(pkg("react").dependencies["@liteds/css"]).toBe(v);
  });

  it("move together on release, without touching packages of other repos", () => {
    const next = JSON.parse(writeVersion(JSON.stringify(pkg("react")), "9.9.9"));
    expect(next.version).toBe("9.9.9");
    expect(next.dependencies["@liteds/css"]).toBe("9.9.9");
    expect(next.dependencies["@liteds/icons-react"]).toBe(pkg("react").dependencies["@liteds/icons-react"]);
  });

  it.each(FRAMEWORK_IDS)("@liteds/%s lists every package its components import", (framework) => {
    const deps = Object.keys({ ...pkg(framework).dependencies, ...pkg(framework).peerDependencies });
    for (const item of getRegistry(framework).filter((i) => i.type !== "block"))
      for (const d of item.dependencies) expect(deps).toContain(d.replace(/(.)@.*/, "$1"));
  });

  it("plain token CSS has no Tailwind theme block", () => {
    const out = plainCss("@theme {\n  --*: initial;\n\n  --color-bg: #fff;\n}\n");
    expect(out).toBe(":root {\n  --color-bg: #fff;\n}\n");
  });
});

describe.each(FRAMEWORK_IDS)("Lite registry for %s", (framework) => {
  const items = getRegistry(framework);
  const names = new Set(items.map((i) => i.name));

  it("has cn, every component and every block, with unique names", () => {
    expect(items[0].name).toBe("cn");
    expect(names.size).toBe(items.length);
    expect(items.some((i) => i.name === "button" && i.type === "component")).toBe(true);
    expect(items.some((i) => i.type === "block")).toBe(true);
    expect(getRegistryIndex(framework).items).toHaveLength(items.length);
  });

  it("resolves every registry dependency", () => {
    for (const item of items) for (const d of item.registryDependencies) expect(names, `${item.name} → ${d}`).toContain(d);
  });

  it("has every component and block that React has", () => {
    const missing = getRegistry().map((i) => i.name).filter((name) => !names.has(name));
    expect(missing).toEqual(framework === "react-native" ? NOT_ON_A_PHONE : []);
  });

  it("copies every file that its files import", () => {
    const paths = new Set(items.flatMap((i) => i.files.map((f) => f.path)));
    for (const item of items)
      for (const file of item.files)
        for (const [, spec] of file.content.matchAll(/from "(\.[^"]+)"/g)) {
          const target = join(file.path, "..", spec);
          const found = ["", ".ts", ".tsx", "/index.ts"].some((end) => paths.has(target + end));
          expect(found, `${file.path} → ${spec}`).toBe(true);
        }
  });
});

describe("the example files of the blocks", () => {
  it("are all on the site, which the copied code loads them from", () => {
    const names = readdirSync(join(ROOT, "public/demo")).map((f) => f.replace(/\.\w+$/, ""));
    const code = getRegistry("react-native").flatMap((item) => item.files.map((file) => file.content)).join("\n");
    const urls = [...code.matchAll(/litedesignsystem\.vercel\.app\/demo\/([\w-]+)\.\w+/g)].map((m) => m[1]);
    const pictures = [...code.matchAll(/\bpicture\("([\w-]+)"\)/g)].map((m) => m[1]);
    expect(urls.length).toBeGreaterThan(0);
    expect(pictures.length).toBeGreaterThan(0);
    for (const name of [...urls, ...pictures]) expect(names).toContain(name);
  });
});

describe("the React Native props of the docs", () => {
  it("are up to date (npx tsx scripts/build-react-native-props.ts)", () => {
    expect(readFileSync(join(ROOT, "packages/react-native/props.json"), "utf8")).toBe(nativePropsFile());
  });

  it("cover every component, and say what it takes", () => {
    const props = readNativeProps();
    for (const file of readdirSync(join(ROOT, "packages/react-native/examples")).map((f) => f.replace(".tsx", "")).filter((f) => f !== "develop")) {
      expect(props[file]?.length, file).toBeGreaterThan(0);
      for (const component of props[file]) expect(component.props.length > 0 || component.extends, component.name).toBeTruthy();
    }
  });
});

describe("@liteds/cli", () => {
  let dir: string;
  let registry: string;
  const cli = (...args: string[]) =>
    execFileSync("node", [join(ROOT, "packages/cli/index.mjs"), ...args, "--cwd", dir, "--no-install"], {
      encoding: "utf8",
    });

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), "liteds-cli-"));
    registry = join(dir, ".registry");
    mkdirSync(registry);
    for (const item of getRegistry()) writeFileSync(join(registry, `${item.name}.json`), JSON.stringify(item));
    writeFileSync(join(registry, "index.json"), JSON.stringify(getRegistryIndex()));
    for (const framework of ["vue", "svelte", "angular", "react-native"] as const) {
      mkdirSync(join(registry, framework));
      for (const item of getRegistry(framework)) writeFileSync(join(registry, framework, `${item.name}.json`), JSON.stringify(item));
    }
    mkdirSync(join(dir, "src/app"), { recursive: true });
    writeFileSync(join(dir, "src/app/globals.css"), '@import "tailwindcss";\n\nbody {}\n');
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it("init writes lite.json and adds @liteds/css to the stylesheet", () => {
    const out = cli("init", "--registry", registry);
    expect(out).toContain("Skipped: npm install @liteds/css");
    expect(readFileSync(join(dir, "src/app/globals.css"), "utf8")).toBe(
      '@import "tailwindcss";\n@import "@liteds/css";\n\nbody {}\n',
    );
    expect(JSON.parse(readFileSync(join(dir, "lite.json"), "utf8")).dirs.ui).toBe("src/components/ui");
  });

  it("add copies an item with its Lite dependencies and lists its npm packages", () => {
    const out = cli("add", "combobox");
    for (const f of ["ui/combobox.tsx", "ui/overlay-styles.ts", "lib/cn.ts", "lib/token-names.ts"])
      expect(existsSync(join(dir, "src", f.startsWith("ui") ? "components" : "", f)), f).toBe(true);
    expect(out).toMatch(/Skipped: npm install .*radix-ui@/);
    expect(cli("add", "combobox")).toContain("Kept src/components/ui/combobox.tsx");
  });

  it("add maps the import aliases from lite.json", () => {
    const config = JSON.parse(readFileSync(join(dir, "lite.json"), "utf8"));
    config.aliases.lib = "~/utils";
    writeFileSync(join(dir, "lite.json"), JSON.stringify(config));
    cli("add", "badge", "--overwrite");
    expect(readFileSync(join(dir, "src/components/ui/badge.tsx"), "utf8")).toContain('from "~/utils/cn"');
  });

  it("sets a Vue project up and adds Vue files to it", () => {
    const app = join(dir, "vue-app");
    mkdirSync(join(app, "src"), { recursive: true });
    writeFileSync(join(app, "package.json"), JSON.stringify({ dependencies: { vue: "^3.5.0" } }));
    const vue = (...args: string[]) =>
      execFileSync("node", [join(ROOT, "packages/cli/index.mjs"), ...args, "--cwd", app, "--no-install"], { encoding: "utf8" });
    expect(vue("init", "--registry", registry)).toContain("for Vue");
    expect(JSON.parse(readFileSync(join(app, "lite.json"), "utf8")).framework).toBe("vue");
    const out = vue("add", "block-list-detail");
    for (const f of ["components/blocks/ListDetail.vue", "components/blocks/list-detail.ts", "components/ui/sidebar/index.ts", "lib/cn.ts"])
      expect(existsSync(join(app, "src", f)), f).toBe(true);
    expect(out).toMatch(/Skipped: npm install .*reka-ui@/);
  });

  it("sets a Svelte and a SvelteKit project up and adds Svelte files to them", () => {
    const start = (name: string, dependencies: Record<string, string>, imports?: Record<string, string>) => {
      const app = join(dir, name);
      mkdirSync(join(app, "src"), { recursive: true });
      // Both have a svelte.config.js, so only the packages tell them apart.
      writeFileSync(join(app, "svelte.config.js"), "export default {};\n");
      writeFileSync(join(app, "package.json"), JSON.stringify({ devDependencies: dependencies, imports }));
      const run = (...args: string[]) =>
        execFileSync("node", [join(ROOT, "packages/cli/index.mjs"), ...args, "--cwd", app, "--no-install"], { encoding: "utf8" });
      expect(run("init", "--registry", registry)).toContain("for Svelte");
      return { app, out: run("add", "block-list-detail") };
    };
    const { app, out } = start("svelte-app", { svelte: "^5.0.0" });
    for (const f of ["components/blocks/ListDetail.svelte", "components/ui/sidebar/index.ts", "lib/cn.ts"])
      expect(existsSync(join(app, "src", f)), f).toBe(true);
    expect(out).toMatch(/Skipped: npm install .*@liteds\/icons-svelte@/);

    const kit = start("kit-app", { svelte: "^5.0.0", "@sveltejs/kit": "^2.0.0" });
    const block = readFileSync(join(kit.app, "src/lib/components/blocks/ListDetail.svelte"), "utf8");
    expect(block).toContain('from "$lib/components/ui/');
    expect(block).not.toContain('from "@/');
    expect(existsSync(join(kit.app, "src/lib/lite/cn.ts"))).toBe(true);

    // SvelteKit 3 has `#lib` in package.json instead of `$lib`, and TypeScript then wants whole file names.
    const next = start("kit-3-app", { svelte: "^5.0.0", "@sveltejs/kit": "^3.0.0" }, { "#lib/*": "./src/lib/*" });
    const button = readFileSync(join(next.app, "src/lib/components/ui/button/Button.svelte"), "utf8");
    expect(button).toContain('from "#lib/lite/cn.ts"');
    expect(readFileSync(join(next.app, "src/lib/components/blocks/ListDetail.svelte"), "utf8")).toMatch(/from "#lib\/components\/ui\/[a-z-]+\/index\.ts"/);
  });

  it("sets an Angular project up with the @/ alias and adds Angular files to it", () => {
    const app = join(dir, "angular-app");
    mkdirSync(join(app, "src"), { recursive: true });
    writeFileSync(join(app, "package.json"), JSON.stringify({ dependencies: { "@angular/core": "^22.0.0" } }));
    writeFileSync(join(app, "tsconfig.json"), '/* A comment. */\n{\n  "compilerOptions": {\n    "strict": true\n  }\n}\n');
    const angular = (...args: string[]) =>
      execFileSync("node", [join(ROOT, "packages/cli/index.mjs"), ...args, "--cwd", app, "--no-install"], { encoding: "utf8" });
    expect(angular("init", "--registry", registry)).toContain("for Angular");
    expect(readFileSync(join(app, "tsconfig.json"), "utf8")).toContain('/* A comment. */\n{\n  "compilerOptions": {\n    "paths": { "@/*": ["./src/*"] },');
    const out = angular("add", "block-list-detail");
    for (const f of ["components/blocks/list-detail.ts", "components/ui/sidebar.ts", "lib/cn.ts", "lib/overlay.ts"])
      expect(existsSync(join(app, "src", f)), f).toBe(true);
    expect(out).toMatch(/Skipped: npm install .*@liteds\/icons-angular@/);
  });

  it("sets a React Native app without Expo up with Babel, and leaves Expo modules out", () => {
    const app = join(dir, "bare-app");
    mkdirSync(app, { recursive: true });
    writeFileSync(join(app, "package.json"), JSON.stringify({ dependencies: { react: "19.3.0", "react-native": "0.88.2" } }));
    writeFileSync(join(app, "tsconfig.json"), '{\n  "extends": "@react-native/typescript-config"\n}\n');
    writeFileSync(join(app, "babel.config.js"), "module.exports = {\n  presets: ['module:@react-native/babel-preset'],\n};\n");
    const bare = (...args: string[]) =>
      execFileSync("node", [join(ROOT, "packages/cli/index.mjs"), ...args, "--cwd", app, "--no-install"], { encoding: "utf8" });
    expect(bare("init", "--registry", registry)).toContain("Skipped: npm install babel-plugin-module-resolver react-native-worklets");
    const babel = readFileSync(join(app, "babel.config.js"), "utf8");
    expect(babel).toContain('plugins: [["module-resolver", { alias: { "@": "./" } }], "react-native-worklets/plugin"],');
    expect(readFileSync(join(app, "tsconfig.json"), "utf8")).toContain('"compilerOptions": { "paths": { "@/*": ["./*"] } },');
    bare("init", "--registry", registry);
    expect(readFileSync(join(app, "babel.config.js"), "utf8")).toBe(babel);
    const out = bare("add", "copy-field", "audio-player");
    expect(out).toContain("npx expo install expo-audio");
    expect(out).toMatch(/Skipped: npm install .*@react-native-clipboard\/clipboard/);
    expect(out).not.toMatch(/npm install .*expo-/);
  });

  it("sets an Expo app up without CSS and adds React Native files to it", () => {
    const app = join(dir, "expo-app");
    mkdirSync(join(app, "src"), { recursive: true });
    writeFileSync(join(app, "package.json"), JSON.stringify({ dependencies: { expo: "~58.0.0", react: "19.3.0", "react-native": "0.88.2" } }));
    writeFileSync(join(app, "tsconfig.json"), '{\n  "extends": "expo/tsconfig.base",\n  "compilerOptions": {\n    "strict": true\n  }\n}\n');
    const native = (...args: string[]) =>
      execFileSync("node", [join(ROOT, "packages/cli/index.mjs"), ...args, "--cwd", app, "--no-install"], { encoding: "utf8" });
    const start = native("init", "--registry", registry);
    expect(start).toContain("for React Native");
    expect(start).not.toMatch(/css|Babel/);
    expect(readFileSync(join(app, "tsconfig.json"), "utf8")).toContain('"paths": { "@/*": ["./src/*"] }');
    expect(JSON.parse(readFileSync(join(app, "lite.json"), "utf8"))).toMatchObject({ framework: "react-native", css: null });
    const out = native("add", "copy-field", "block-sign-in");
    for (const f of ["components/blocks/sign-in.tsx", "components/ui/box.tsx", "lib/theme.tsx", "lib/clipboard.ts"])
      expect(existsSync(join(app, "src", f)), f).toBe(true);
    expect(existsSync(join(app, "src/lib/web-view.tsx"))).toBe(false);
    // Expo picks the version of a native package; the packages of Lite come with theirs.
    expect(out).toMatch(/Skipped: npx expo install .*@liteds\/icons-react-native@\S+ react-native-svg expo-clipboard/);
  });

  it("add fails clearly for an unknown item", () => {
    expect(() => cli("add", "not-a-component")).toThrow(/not in the Lite registry/);
  });
});
