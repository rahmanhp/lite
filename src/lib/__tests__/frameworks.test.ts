import { existsSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";
import { describe, expect, it } from "vitest";
import { FRAMEWORK_IDS, FRAMEWORKS } from "../frameworks";

const pages = readdirSync("src/content/docs/components/web").map((file) => basename(file, ".mdx"));

describe("framework examples", () => {
  it.each(FRAMEWORK_IDS.filter((id) => FRAMEWORKS[id].examples))("%s has an example for every Web component", (id) => {
    const { examples, extension } = FRAMEWORKS[id];
    expect(pages.filter((page) => !existsSync(join(examples!, `${page}.${extension}`)))).toEqual([]);
  });
});
