import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { DOC_CONTENT } from "@/content/docs";
import { BLOCK_CATEGORIES } from "@/content/docs/blocks";
import { COMPONENT_CATEGORIES } from "@/content/docs/categories";
import { COMPONENTS } from "@/content/docs/components";
import { en } from "@/content/en";
import { getHeadings, isWritten } from "@/lib/docs";
import { docHref, docLabel, docsRedirects, getDoc, getDocByHref, getPager, READY_DOCS, sectionHref } from "@/lib/docs-nav";
import { NATIVE_IDS, nativeBlockFiles, nativeBlockNames } from "@/lib/native-blocks";
import { PLATFORM_IDS } from "@/lib/platforms";
import { onPlatform } from "@/lib/switch-platform";
import { ITEMS_FILE, NAV_TREE_FILE, navTreeJson, platformItemsJson, VERCEL_FILE, vercelJson } from "../../../scripts/build-nav";

const DOCS_DIR = path.join(process.cwd(), "src/content/docs");

function mdxFiles(dir: string, prefix = ""): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory()) return mdxFiles(path.join(dir, entry.name), `${prefix}${entry.name}/`);
    return entry.name.endsWith(".mdx") ? [`${prefix}${entry.name.replace(/\.mdx$/, "")}`] : [];
  });
}

describe("docs registry", () => {
  it("has the totals that Home and Get started name", () => {
    const total = (kind: string) => READY_DOCS.filter((entry) => entry.kind === kind).length.toLocaleString("en-US");
    const stats = Object.fromEntries(en.home.stats.map(({ label, value }) => [label, value]));
    expect(stats).toMatchObject({ Components: total("component"), Blocks: total("block"), Platforms: String(PLATFORM_IDS.length) });
    expect(en.home.blocksTools.blocks.text).toContain(`${total("block")} blocks`);
    expect(fs.readFileSync(path.join(DOCS_DIR, "get-started.mdx"), "utf8")).toContain(`${total("component")} accessible components`);
  });

  it("has the component count of each UI Kit that Home and the Design page name", () => {
    const design = fs.readFileSync(path.join(DOCS_DIR, "get-started/design.mdx"), "utf8");
    for (const kit of en.home.platforms.kits) {
      const count = READY_DOCS.filter((entry) => entry.kind === "component" && entry.platform === kit.id).length;
      expect(kit.count, kit.id).toBe(`${count} components`);
      expect(design.split("\n").find((line) => line.includes(`| ${kit.title} `)), kit.id).toContain(`| ${count} `);
    }
    expect(en.home.platforms.kits[0].text).toContain(en.home.platforms.kits[0].count);
  });

  it("gives every MDX file a page and lists it in DOC_CONTENT", () => {
    const files = mdxFiles(DOCS_DIR).sort();
    expect(Object.keys(DOC_CONTENT).sort()).toEqual(files);
    for (const key of files) expect(getDoc(key), key).not.toBeNull();
  });

  it("makes only blocks, categories and React Native components without a file", () => {
    for (const entry of READY_DOCS.filter((one) => !isWritten(one))) {
      const made = entry.kind === "block" || entry.kind.endsWith("-category") || (entry.kind === "component" && entry.platform === "react-native");
      expect(made, entry.href).toBe(true);
    }
  });

  it("has every URL once", () => {
    expect(new Set(READY_DOCS.map((entry) => entry.href)).size).toBe(READY_DOCS.length);
    expect(new Set(READY_DOCS.map((entry) => entry.key)).size).toBe(READY_DOCS.length);
  });

  it("puts the platform first in a URL, then the path of the breadcrumb", () => {
    expect(docHref("components/web/button")).toBe("/components/web/actions/button");
    expect(docHref("blocks/ios/sign-in")).toBe("/blocks/ios/authentication/sign-in");
    expect(docHref("get-started/android")).toBe("/setup/android");
    expect(docHref("foundations")).toBe("/foundations");
    expect(docHref("resources/not-a-page")).toBeNull();
    expect(getDoc("components/web/button")!.parents).toEqual([
      { label: "Components", href: "/components/web" },
      { label: "Actions", href: "/components/web/actions" },
    ]);
    expect(sectionHref("tools")).toBe("/tools");
    expect(sectionHref("components")).toBe("/components/web");
    expect(sectionHref("resources")).toBe("/resources");
  });

  it("gives every name in a breadcrumb a page, and every section one that leads to all of its pages", () => {
    for (const { href, parents } of READY_DOCS) for (const parent of parents) expect(getDocByHref(parent.href), `${parent.label} above ${href}`).not.toBeNull();
    for (const slug of ["language", "practices", "foundations", "tools", "resources", "legal"]) {
      const text = fs.readFileSync(`src/content/docs/${slug}.mdx`, "utf-8");
      for (const page of READY_DOCS.filter((one) => one.key.startsWith(`${slug}/`))) expect(text, page.key).toContain(`to="${page.key}"`);
    }
  });

  it("names any page of the tree, ready or not", () => {
    expect(docLabel("legal/privacy")).toBe("Privacy & cookies");
    expect(docLabel("components")).toBe("Components");
    expect(() => docLabel("nope/page")).toThrow();
  });

  it("orders Previous and Next by the sidebar and stays on the platform", () => {
    expect(getPager(READY_DOCS[0]).prev).toBeNull();
    const { prev, next } = getPager(getDoc("components/android/button")!);
    expect(prev?.href).toBe("/components/android/actions");
    expect(next?.platform).toBe("android");
    for (const entry of READY_DOCS.filter((one) => one.platform)) {
      const { prev, next } = getPager(entry);
      expect(prev && next, entry.href).toBeTruthy();
    }
  });

  it("never gives a heading the id of the page's main landmark, nor two headings the same one", () => {
    for (const entry of READY_DOCS) {
      const ids = getHeadings(entry).map((heading) => heading.id);
      expect(ids, entry.key).not.toContain("main");
      expect(new Set(ids).size, entry.key).toBe(ids.length);
    }
  });

  it("reads the H2s of a page for On this page", () => {
    expect(getHeadings(getDoc("get-started")!)).toEqual([
      { id: "what-lite-is", label: "What Lite is" },
      { id: "why-lite", label: "Why Lite" },
      { id: "choose-your-path", label: "Choose your path" },
      { id: "the-lite-ecosystem", label: "The Lite ecosystem" },
    ]);
  });
});

describe("categories", () => {
  it("put every component in exactly one", () => {
    const listed = COMPONENT_CATEGORIES.flatMap((category) => category.components);
    expect(new Set(listed).size).toBe(listed.length);
    for (const [platform, pages] of Object.entries(COMPONENTS)) {
      for (const { slug } of pages) expect(getDoc(`components/${platform}/${slug}`)?.category, `${platform}/${slug}`).toBeTruthy();
    }
  });

  it("list every block of the native packages, each with its file", () => {
    const pascal = (slug: string) => slug.replace(/(^|-)(.)/g, (_, dash, letter: string) => letter.toUpperCase());
    const listed = BLOCK_CATEGORIES.flatMap((category) => category.blocks.map((block) => pascal(block.slug)));
    // A part that several chat blocks share, not a block.
    const parts = ["ChatTurn"];
    for (const platform of NATIVE_IDS) {
      for (const name of nativeBlockNames(platform).filter((one) => !parts.includes(one))) expect(listed, `${platform} ${name}`).toContain(name);
      for (const entry of READY_DOCS.filter((one) => one.kind === "block" && one.platform === platform)) {
        expect(nativeBlockFiles(platform, entry.slug).length, entry.href).toBeGreaterThan(0);
      }
    }
  });
});

describe("another platform", () => {
  it("keeps the same page, also under another name", () => {
    expect(onPlatform("/components/web/actions/button", "ios")).toBe("/components/ios/actions/button");
    expect(onPlatform("/components/web/forms/switch", "ios")).toBe("/components/ios/forms/toggle");
    expect(onPlatform("/blocks/web/authentication/sign-in", "windows")).toBe("/blocks/windows/authentication/sign-in");
    expect(onPlatform("/setup/web", "android")).toBe("/setup/android");
  });

  it("falls back to the category and then to all of them", () => {
    expect(onPlatform("/components/web/actions/link", "ios")).toBe("/components/ios/actions");
    expect(onPlatform("/components/web/layout", "ios")).toBe("/components/ios");
    expect(onPlatform("/foundations/color", "ios")).toBeNull();
  });

  it("always leads to a page that exists", () => {
    for (const entry of READY_DOCS.filter((one) => one.platform)) {
      for (const platform of PLATFORM_IDS) {
        const href = onPlatform(entry.href, platform)!;
        expect(getDocByHref(href), `${entry.href} on ${platform}: ${href}`).not.toBeNull();
        if (platform === entry.platform) expect(href).toBe(entry.href);
      }
    }
  });
});

describe("redirects", () => {
  /** Where an address ends up, the way Vercel reads `vercel.json`. */
  const follow = (from: string) => {
    for (const one of docsRedirects()) {
      // The ones with a cookie are for people who picked a platform before.
      if ("has" in one) continue;
      const { source, destination } = one;
      const match = new RegExp(`^${source.replace(/:(\w+)\(([^)]+)\)/g, "(?<$1>$2)")}$`).exec(from);
      if (match) return destination.replace(/:(\w+)/g, (_, name: string) => match.groups![name]);
    }
    return null;
  };

  it("keep every address of 0.0.2 working", () => {
    expect(follow("/components/web/button")).toBe("/components/web/actions/button");
    expect(follow("/components/overview")).toBe("/components");
    expect(follow("/components")).toBe("/components/web");
    expect(follow("/blocks/authentication")).toBe("/blocks/web/authentication");
    expect(follow("/get-started/overview")).toBe("/get-started");
    for (const [platform, pages] of Object.entries(COMPONENTS)) {
      for (const { slug } of pages) expect(follow(`/components/${platform}/${slug}`)).toBe(docHref(`components/${platform}/${slug}`));
    }
  });

  it("lead to pages that exist and never hide one", () => {
    for (const entry of READY_DOCS) expect(follow(entry.href), entry.href).toBeNull();
    for (const { destination } of docsRedirects().filter((one) => !one.destination.includes(":"))) expect(getDocByHref(follow(destination) ?? destination), destination).not.toBeNull();
  });

  it("send the addresses with the platform first to the new ones", () => {
    expect(follow("/ios")).toBe("/setup/ios");
    expect(follow("/ios/get-started")).toBe("/setup/ios");
    expect(follow("/android/blocks")).toBe("/blocks/android");
  });
});

describe("the files of `npm run nav`", () => {
  it("are up to date", async () => {
    expect(fs.readFileSync(ITEMS_FILE, "utf-8")).toBe(platformItemsJson());
    expect(fs.readFileSync(NAV_TREE_FILE, "utf-8")).toBe(await navTreeJson());
    expect(fs.readFileSync(VERCEL_FILE, "utf-8")).toBe(await vercelJson());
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
