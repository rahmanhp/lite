import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { FRAMEWORK_IDS } from "../../src/lib/frameworks";
import { getRegistry, getRegistryIndex } from "../../src/lib/registry";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { plainCss } = require("../build-packages.js");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { writeVersion } = require("../package-version.js");

const ROOT = join(__dirname, "../..");
const pkg = (name: string) => JSON.parse(readFileSync(join(ROOT, "packages", name, "package.json"), "utf8"));

describe("@liteds/* packages", () => {
  it("share the website version and depend on each other at it", () => {
    const v = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")).version;
    for (const n of ["tokens", "tokens-react-native", "css", "react", "vue", "cli"]) expect(pkg(n).version).toBe(v);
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
    const deps = Object.keys(pkg(framework).dependencies);
    for (const item of getRegistry(framework).filter((i) => i.type !== "block"))
      for (const d of item.dependencies) expect(deps).toContain(d.slice(0, d.lastIndexOf("@")));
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
    for (const { name } of getRegistry()) expect(names).toContain(name);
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
    mkdirSync(join(registry, "vue"));
    for (const item of getRegistry("vue")) writeFileSync(join(registry, "vue", `${item.name}.json`), JSON.stringify(item));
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

  it("add fails clearly for an unknown item", () => {
    expect(() => cli("add", "not-a-component")).toThrow(/not in the Lite registry/);
  });
});
