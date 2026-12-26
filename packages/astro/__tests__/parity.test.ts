import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import type { AstroComponentFactory } from "astro/runtime/server/index.js";
import { beforeAll, describe, expect, it } from "vitest";
import { LIBRARY_BLOCKS } from "../../../tests/parity/markup";
import { pascal, reactBlocks } from "../../../tests/parity/react";
import { pageMarkup } from "./normalize";

/** The Astro package follows the React one: the same components, the same shared code and the same markup. */

const ROOT = join(import.meta.dirname, "../../..");
const UI = join(ROOT, "src/components/ui");
const react = import.meta.glob<Record<string, unknown>>(["../../../src/components/ui/*.{ts,tsx}"]);
const astro = import.meta.glob<Record<string, unknown>>("../src/ui/*/index.ts");
const blocks = import.meta.glob<{ default: AstroComponentFactory }>("../src/blocks/*.astro");

const names = readdirSync(UI)
  .filter((file) => /\.tsx?$/.test(file))
  .map((file) => file.replace(/\.tsx?$/, ""));

describe("Astro components", () => {
  it.each(["cn.ts", "token-names.ts"])("use the same %s", (file) => {
    expect(readFileSync(join(ROOT, "packages/astro/src/lib", file), "utf8")).toBe(readFileSync(join(ROOT, "src/lib", file), "utf8"));
  });

  it.each(names)("%s exports what the React file exports", async (name) => {
    const file = [".ts", ".tsx"].map((end) => `../../../src/components/ui/${name}${end}`).find((path) => path in react)!;
    expect(existsSync(join(ROOT, "packages/astro/src/ui", name, "index.ts")), "the folder is missing").toBe(true);
    const [theirs, ours] = [await react[file](), await astro[`../src/ui/${name}/index.ts`]()];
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

describe("Astro blocks", () => {
  let container: AstroContainer;
  beforeAll(async () => {
    container = await AstroContainer.create();
  });
  it.each(reactBlocks)("%s renders what the React block renders", async (name, render) => {
    const { default: block } = await blocks[`../src/blocks/${pascal(name)}.astro`]();
    const [theirs, ours] = [await render(), await container.renderToString(block)];
    if (name in LIBRARY_BLOCKS) expect(ours.length).toBeGreaterThan(1000);
    else expect(pageMarkup(ours)).toBe(pageMarkup(theirs));
  });
});
