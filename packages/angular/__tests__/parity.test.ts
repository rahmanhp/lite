import "@angular/compiler";
import { provideZonelessChangeDetection, type Type } from "@angular/core";
import { bootstrapApplication, type BootstrapContext } from "@angular/platform-browser";
import { provideServerRendering, renderApplication } from "@angular/platform-server";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";
import { LIBRARY_BLOCKS, markup } from "../../../tests/parity/markup";
import { pascal, reactBlocks } from "../../../tests/parity/react";
import { inputsIn, tidy } from "./tidy";

/** The Angular package follows the React one: the same components, the same shared code and the same markup. */

const ROOT = join(__dirname, "../../..");
const UI = join(ROOT, "src/components/ui");
const react = import.meta.glob<Record<string, unknown>>(["../../../src/components/ui/*.{ts,tsx}"]);
// Compiled by `compile.ts` before the tests.
const load = (path: string): Promise<Record<string, unknown>> => import(/* @vite-ignore */ join(__dirname, "../.test/dist", `${path}.js`));

const names = readdirSync(UI)
  .filter((file) => /\.tsx?$/.test(file))
  .map((file) => file.replace(/\.tsx?$/, ""));

describe("Angular components", () => {
  it.each(["cn.ts", "token-names.ts"])("use the same %s", (file) => {
    expect(readFileSync(join(ROOT, "packages/angular/src/lib", file), "utf8")).toBe(readFileSync(join(ROOT, "src/lib", file), "utf8"));
  });

  it.each(names)("%s exports what the React file exports", async (name) => {
    const file = [".ts", ".tsx"].map((end) => `../../../src/components/ui/${name}${end}`).find((path) => path in react)!;
    expect(existsSync(join(ROOT, "packages/angular/src/ui", `${name}.ts`)), "the file is missing").toBe(true);
    const [theirs, ours] = [await react[file](), await load(`ui/${name}`)];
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

/** What a page gets from the server for one block. */
async function render(block: Type<unknown>) {
  const selector = (block as unknown as { ɵcmp: { selectors: string[][] } }).ɵcmp.selectors[0][0];
  const bootstrap = (context: BootstrapContext) =>
    bootstrapApplication(block, { providers: [provideZonelessChangeDetection(), provideServerRendering()] }, context);
  const html = await renderApplication(bootstrap, {
    document: `<html><head></head><body><${selector}></${selector}></body></html>`,
    url: "/",
  });
  return clean(html, inputsIn(block));
}

/** React writes these for its own scripts: an empty value, and the stop for Tab of a group with arrow keys. */
function same(html: string) {
  const { document } = new JSDOM(html).window;
  for (const element of document.querySelectorAll("noscript")) element.remove();
  // A hidden field stands next to its button in React, in it here.
  for (const field of document.querySelectorAll("button > input[type=hidden]")) field.parentElement!.after(field);
  for (const element of document.body.querySelectorAll("*")) {
    if (!element.getAttribute("value") || element.localName === "button") element.removeAttribute("value");
    if (/^(toolbar|radiogroup|tablist|group)$/.test(element.getAttribute("role") ?? "") && element.getAttribute("tabindex") === "-1")
      element.removeAttribute("tabindex");
    if (/^(outline: ?none|animation-duration: ?0s);?$/.test(element.getAttribute("style") ?? "")) element.removeAttribute("style");
  }
  return document.body.innerHTML;
}

function clean(html: string, inputs: Map<string, Set<string>>) {
  const { document } = new JSDOM(html).window;
  for (const element of document.querySelectorAll("script, style, link")) element.remove();
  tidy(document.body, inputs);
  return document.body.innerHTML;
}

describe("Angular blocks", () => {
  it.each(reactBlocks)("%s renders what the React block renders", async (name, renderReact) => {
    const block = (await load(`blocks/${name}`))[pascal(name)] as Type<unknown>;
    const [theirs, ours] = [await renderReact(), await render(block)];
    // The orb of voice-assistant moves with Motion in React and with the browser's own animations here.
    if (name in LIBRARY_BLOCKS || name === "voice-assistant") expect(ours.length).toBeGreaterThan(1000);
    else expect(markup(same(ours))).toBe(markup(same(theirs)));
  });
});
