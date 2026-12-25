import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ROOT, build } from "../build-input-data.js";

describe("countries and emoji for the native packages", () => {
  it.each(Object.entries(build()))("%s is up to date (run npm run tokens)", (path, content) => {
    expect(readFileSync(join(ROOT, path), "utf8")).toBe(content);
  });

  it("has every country and every emoji", () => {
    const [swift] = Object.values(build());
    expect(swift.match(/\b[A-Z]{2}\d{1,4}\b/g)).toHaveLength(readFileSync(join(ROOT, "src/components/ui/countries.ts"), "utf8").match(/\b[A-Z]{2}\d{1,4}\b/g)!.length);
    expect(swift).toContain("😀 grinning face");
  });
});
