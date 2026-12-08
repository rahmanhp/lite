import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { OUT, build } from "../build-tokens.js";

describe("token build", () => {
  it("src/styles/tokens.css matches tokens/*.json (run `npm run tokens` after editing them)", () => {
    expect(readFileSync(OUT, "utf8")).toBe(build());
  });

  it("maps Figma names to CSS names and keeps both modes", () => {
    const css = build();
    expect(css).toContain("--liteds-blue-600: #1955ff;");
    expect(css).toContain("--color-primary: var(--liteds-blue-600);");
    expect(css).toMatch(/prefers-color-scheme: dark[\s\S]*--color-link: var\(--liteds-blue-400\);/);
    expect(css).toContain("--text-h1: 2.25rem;");
    expect(css).toContain("--ease-out: cubic-bezier(0.22, 1, 0.36, 1);");
  });
});
