import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { DOC_CONTENT } from "@/content/docs";
import { getHeadings } from "@/lib/docs";
import { docHref, docLabel, getNavTree, getPager, isFullSite, READY_DOCS, sectionHref, sectionRedirects } from "@/lib/docs-nav";

const DOCS_DIR = path.join(process.cwd(), "src/content/docs");

function mdxFiles(dir: string, prefix = ""): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory()) return mdxFiles(path.join(dir, entry.name), `${prefix}${entry.name}/`);
    return entry.name.endsWith(".mdx") ? [`${prefix}${entry.name.replace(/\.mdx$/, "")}`] : [];
  });
}

describe("docs registry", () => {
  it("keeps nav.ts `ready`, DOC_CONTENT and the MDX files on disk in step", () => {
    const ready = READY_DOCS.map((entry) => entry.key).sort();
    expect(Object.keys(DOC_CONTENT).sort()).toEqual(ready);
    expect(mdxFiles(DOCS_DIR).sort()).toEqual(ready);
  });

  it("links only ready pages", () => {
    expect(docHref("get-started/overview")).toBe("/get-started/overview");
    expect(docHref("foundations/color")).toBe("/foundations/color");
    expect(docHref("blocks/dashboard")).toBe("/blocks/dashboard");
    expect(docHref("resources/changelog")).toBe("/resources/changelog");
    expect(docHref("resources/not-a-page")).toBeNull();
    expect(sectionHref("get-started")).toBe("/get-started/overview");
    expect(sectionHref("tools")).toBe("/tools/overview");
    expect(sectionHref("resources")).toBe("/resources/figma-kits");
    expect(getNavTree().every((group) => group.href && group.items.length > 0)).toBe(true);
  });

  it("names any page of the tree, ready or not", () => {
    expect(docLabel("resources/privacy")).toBe("Privacy & cookies");
    expect(docLabel("components")).toBe("Components");
    expect(() => docLabel("nope/page")).toThrow();
  });

  it("orders Prev and Next by the sidebar", () => {
    const { prev } = getPager(READY_DOCS[0].key);
    expect(prev).toBeNull();
  });

  it("reads the H2s of a page for On this page", () => {
    expect(getHeadings("get-started/overview")).toEqual([
      { id: "what-lite-is", label: "What Lite is" },
      { id: "why-lite", label: "Why Lite" },
      { id: "choose-your-path", label: "Choose your path" },
      { id: "the-lite-ecosystem", label: "The Lite ecosystem" },
    ]);
  });
});

describe("the Phase 0 gate", () => {
  const original = process.env.VERCEL_ENV;
  afterEach(() => {
    process.env.VERCEL_ENV = original;
  });

  it("builds the full site everywhere but production", () => {
    process.env.VERCEL_ENV = "preview";
    expect(isFullSite()).toBe(true);
    expect(sectionRedirects()).toContainEqual({ source: "/get-started", destination: "/get-started/overview", permanent: false });
    process.env.VERCEL_ENV = "production";
    expect(isFullSite()).toBe(false);
    expect(sectionRedirects()).toEqual([]);
  });
});
