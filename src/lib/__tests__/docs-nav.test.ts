import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { DOC_CONTENT } from "@/content/docs";
import { getHeadings } from "@/lib/docs";
import { docHref, docLabel, getNavTree, getPager, READY_DOCS, sectionHref, sectionRedirects } from "@/lib/docs-nav";
import { NAV_TREE_FILE, navTreeJson } from "../../../scripts/build-nav";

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

  it("never gives a heading the id of the page's main landmark", () => {
    for (const doc of READY_DOCS) {
      for (const heading of getHeadings(doc.key)) expect(heading.id, doc.key).not.toBe("main");
    }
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

describe("section redirects", () => {
  it("sends each section to its first ready page", () => {
    expect(sectionRedirects()).toContainEqual({ source: "/get-started", destination: "/get-started/overview", permanent: false });
  });

  it("are all in vercel.json, because a static export has no redirects of its own", () => {
    const { redirects } = JSON.parse(fs.readFileSync("vercel.json", "utf-8"));
    for (const redirect of sectionRedirects()) expect(redirects).toContainEqual(redirect);
  });
});

describe("nav-tree.json", () => {
  it("matches nav.ts (run `npm run nav`)", () => {
    expect(fs.readFileSync(NAV_TREE_FILE, "utf-8")).toBe(navTreeJson());
  });
});

describe("Vercel builds", () => {
  const { ignoreCommand } = JSON.parse(fs.readFileSync("vercel.json", "utf-8"));
  // Vercel builds when the command exits with 1 and skips the build when it exits with 0.
  const builds = (env: string, branch: string, message: string) =>
    spawnSync("sh", ["-c", ignoreCommand], {
      env: { ...process.env, VERCEL_ENV: env, VERCEL_GIT_COMMIT_REF: branch, VERCEL_GIT_COMMIT_MESSAGE: message },
    }).status === 1;

  it("always builds staging and production", () => {
    expect(builds("production", "main", "docs: notes")).toBe(true);
    expect(builds("preview", "staging", "docs: notes")).toBe(true);
  });

  it("builds dev only when the commit says [preview]", () => {
    expect(builds("preview", "dev", "fix: a \"quoted\" $HOME `thing`")).toBe(false);
    expect(builds("preview", "dev", "fix: a preview of p")).toBe(false);
    expect(builds("preview", "dev", "fix: a thing [preview]\n\nMore words.")).toBe(true);
  });
});
