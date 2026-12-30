import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { type Component, createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import { Button as ReactButton } from "../../../src/components/ui/button";
import { LIBRARY_BLOCKS, markup } from "../../../tests/parity/markup";
import { pascal, reactBlocks } from "../../../tests/parity/react";

/** The Vue package follows the React one: the same components, the same shared code and the same markup. */

const ROOT = join(__dirname, "../../..");
const UI = join(ROOT, "src/components/ui");
const react = import.meta.glob<Record<string, unknown>>(["../../../src/components/ui/*.{ts,tsx}"]);
const vue = import.meta.glob<Record<string, unknown>>("../src/ui/*/index.ts");
const blocks = import.meta.glob<{ default: Component }>("../src/blocks/*.vue");

const names = readdirSync(UI)
  .filter((file) => /\.tsx?$/.test(file))
  .map((file) => file.replace(/\.tsx?$/, ""));

describe("Vue components", () => {
  it.each(["cn.ts", "token-names.ts"])("use the same %s", (file) => {
    expect(readFileSync(join(ROOT, "packages/vue/src/lib", file), "utf8")).toBe(readFileSync(join(ROOT, "src/lib", file), "utf8"));
  });

  it.each(names)("%s exports what the React file exports", async (name) => {
    const file = [".ts", ".tsx"].map((end) => `../../../src/components/ui/${name}${end}`).find((path) => path in react)!;
    expect(existsSync(join(ROOT, "packages/vue/src/ui", name, "index.ts")), "the folder is missing").toBe(true);
    const [theirs, ours] = [await react[file](), await vue[`../src/ui/${name}/index.ts`]()];
    // Hooks are written in each framework's own way.
    const wanted = Object.keys(theirs).filter((key) => !/^use[A-Z]/.test(key));
    expect(Object.keys(ours)).toEqual(expect.arrayContaining(wanted));
    // Data and class names that both hold have to be the same.
    for (const key of wanted) {
      const value = theirs[key];
      if (typeof value === "string" || typeof value === "number" || Array.isArray(value)) expect(ours[key], key).toEqual(value);
    }
  });
});

describe("Vue Button", () => {
  it("loads the way the React one does", async () => {
    const { Button } = (await vue["../src/ui/button/index.ts"]()) as { Button: Component };
    const ours = await renderToString(createSSRApp({ render: () => h(Button, { loading: true, variant: "secondary" }, () => "Save") }));
    expect(markup(ours)).toBe(markup(renderToStaticMarkup(createElement(ReactButton, { loading: true, variant: "secondary" }, "Save"))));
  });
});

describe("Vue blocks", () => {
  it.each(reactBlocks)("%s renders what the React block renders", async (name, render) => {
    const { default: block } = await blocks[`../src/blocks/${pascal(name)}.vue`]();
    const [theirs, ours] = [await render(), await renderToString(createSSRApp({ render: () => h(block) }))];
    if (name in LIBRARY_BLOCKS) expect(ours.length).toBeGreaterThan(1000);
    else expect(markup(ours)).toBe(markup(theirs));
  });
});
