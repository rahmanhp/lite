import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { type Component, createRawSnippet } from "svelte";
import { render as renderSvelte } from "svelte/server";
import { Button as ReactButton } from "../../../src/components/ui/button";
import { LIBRARY_BLOCKS, markup } from "../../../tests/parity/markup";
import { pascal, reactBlocks } from "../../../tests/parity/react";

/** The Svelte package follows the React one: the same components, the same shared code and the same markup. */

const ROOT = join(__dirname, "../../..");
const UI = join(ROOT, "src/components/ui");
const react = import.meta.glob<Record<string, unknown>>(["../../../src/components/ui/*.{ts,tsx}"]);
const svelte = import.meta.glob<Record<string, unknown>>("../src/ui/*/index.ts");
const blocks = import.meta.glob<{ default: Component }>("../src/blocks/*.svelte");

const names = readdirSync(UI)
  .filter((file) => /\.tsx?$/.test(file))
  .map((file) => file.replace(/\.tsx?$/, ""));

describe("Svelte components", () => {
  it.each(["cn.ts", "token-names.ts"])("use the same %s", (file) => {
    expect(readFileSync(join(ROOT, "packages/svelte/src/lib", file), "utf8")).toBe(readFileSync(join(ROOT, "src/lib", file), "utf8"));
  });

  it.each(names)("%s exports what the React file exports", async (name) => {
    const file = [".ts", ".tsx"].map((end) => `../../../src/components/ui/${name}${end}`).find((path) => path in react)!;
    expect(existsSync(join(ROOT, "packages/svelte/src/ui", name, "index.ts")), "the folder is missing").toBe(true);
    const [theirs, ours] = [await react[file](), await svelte[`../src/ui/${name}/index.ts`]()];
    // Hooks are written in each framework's own way.
    const wanted = Object.keys(theirs).filter((key) => !/^use[A-Z]/.test(key));
    expect(Object.keys(ours)).toEqual(expect.arrayContaining(wanted));
    // Data and class names that both hold have to be the same.
    for (const key of wanted) {
      const value = theirs[key];
      if (typeof value === "string" || typeof value === "number" || Array.isArray(value)) expect(ours[key], key).toEqual(value);
    }
  }, 30_000);
});

/** Blocks with a part that Svelte does in its own way, with the reason. */
const OWN_BLOCKS: Record<string, string> = {
  ...LIBRARY_BLOCKS,
  "two-step": "the code field: input-otp in React, the Pin Input of Bits UI here",
  "voice-assistant": "the orb: Motion moves it in React, CSS here",
};

describe("Svelte Button", () => {
  it("loads the way the React one does", async () => {
    const { Button } = (await svelte["../src/ui/button/index.ts"]()) as { Button: Component<Record<string, unknown>> };
    const children = createRawSnippet(() => ({ render: () => "<span>Save</span>" }));
    const ours = renderSvelte(Button, { props: { loading: true, variant: "secondary", children } }).body;
    const label = createElement("span", null, "Save");
    expect(markup(ours)).toBe(markup(renderToStaticMarkup(createElement(ReactButton, { loading: true, variant: "secondary" }, label))));
  });
});

describe("Svelte blocks", () => {
  it.each(reactBlocks)("%s renders what the React block renders", async (name, render) => {
    const { default: block } = await blocks[`../src/blocks/${pascal(name)}.svelte`]();
    const [theirs, ours] = [await render(), renderSvelte(block).body];
    if (name in OWN_BLOCKS) expect(ours.length).toBeGreaterThan(1000);
    // Radix puts the bar of a navigation menu in a box of its own.
    else expect(markup(ours)).toBe(markup(theirs.replace('<div style="position:relative">', "<div>")));
  });
});
