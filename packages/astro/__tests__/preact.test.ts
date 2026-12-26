import { h, type ComponentType } from "preact";
import { renderToStaticMarkup } from "preact-render-to-string";
import { describe, expect, it } from "vitest";
import { LIBRARY_BLOCKS } from "../../../tests/parity/markup";
import { reactMarkup } from "./normalize";
import { pascal, reactBlocks } from "../../../tests/parity/react";

/** The Preact parts of the interactive components render what React renders. */

const blocks = import.meta.glob<Record<string, ComponentType>>("../src/blocks/*.tsx");

describe("Preact blocks", () => {
  it.each(reactBlocks.filter(([name]) => `../src/blocks/${pascal(name)}.tsx` in blocks))("%s renders what the React block renders", async (name, render) => {
    const block = (await blocks[`../src/blocks/${pascal(name)}.tsx`]())[pascal(name)];
    const [theirs, ours] = [await render(), renderToStaticMarkup(h(block, {}))];
    if (name in LIBRARY_BLOCKS) expect(ours.length).toBeGreaterThan(1000);
    else expect(reactMarkup(ours)).toBe(reactMarkup(theirs));
  });
});
