import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it } from "vitest";

/** The examples of the docs work: the types are checked by `astro check`, this draws each one. */

const examples = import.meta.glob<{ default: never }>("../examples/*.astro");

describe("Astro examples", () => {
  it.each(Object.keys(examples))("%s", async (path) => {
    const container = await AstroContainer.create();
    const html = await container.renderToString((await examples[path]()).default);
    expect(html.replace(/<script[\s\S]*?<\/script>/g, "").trim()).toMatch(/^<!DOCTYPE html>\s*<|^</i);
    expect(html).not.toMatch(/\[object |>undefined<|>NaN</);
  });
});
