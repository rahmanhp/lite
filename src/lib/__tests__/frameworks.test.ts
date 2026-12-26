import { existsSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";
import { describe, expect, it } from "vitest";
import { FRAMEWORK_IDS, FRAMEWORKS } from "../frameworks";
import { getRegistry } from "../registry";

const pages = readdirSync("src/content/docs/components/web").map((file) => basename(file, ".mdx"));

describe("framework examples", () => {
  it.each(FRAMEWORK_IDS.filter((id) => FRAMEWORKS[id].examples))("%s has an example for every Web component it has", (id) => {
    const { examples, extension } = FRAMEWORKS[id];
    const names = new Set(getRegistry(id).map((item) => item.name));
    const missing = pages.filter((page) => !existsSync(join(examples!, `${page}.${extension}`)));
    // Only React Native leaves components out.
    expect(missing).toEqual(id === "react-native" ? pages.filter((page) => !names.has(page)) : []);
  });
});
