/**
 * Writes what the docs know about their pages from other files, so it is read once and not on every page:
 * - `platform-items.json`: which blocks each platform has, and which components React Native has, from their source files;
 * - `nav-tree.json`: the labels and URLs that the sidebar and the search need. They import it, so it ships once as a
 *   cached script;
 * - the redirects of the docs in `vercel.json`.
 * Run `npm run nav` after a change to the lists in `src/content/docs/` or a new block (unit tests fail when a file is stale).
 */
import fs from "node:fs";
import path from "node:path";
import { BLOCK_CATEGORIES } from "../src/content/docs/blocks";
import { COMPONENTS } from "../src/content/docs/components";
import { NATIVE_IDS, namesIn, nativeBlockFiles } from "../src/lib/native-blocks";

const file = (name: string) => path.join(process.cwd(), name);
export const NAV_TREE_FILE = file("src/content/docs/nav-tree.json");
export const ITEMS_FILE = file("src/content/docs/platform-items.json");
export const VERCEL_FILE = file("vercel.json");

/** One line per page without children, so a change to one page is a change to one line. */
export async function navTreeJson() {
  const { getNavTree } = await import("../src/lib/docs-nav");
  const json = JSON.stringify(getNavTree(), null, 1);
  return `${json.replace(/\{\s+"label": (".*"),\s+"href": (.*),\s+"items": \[\]\s+\}/g, '{ "label": $1, "href": $2, "items": [] }')}\n`;
}

export function platformItemsJson() {
  const blocks = BLOCK_CATEGORIES.flatMap((category) => category.blocks);
  const web = blocks.filter((block) => !block.native).map((block) => block.slug);
  const expo = namesIn("packages/react-native/src/blocks");
  const items = {
    components: { "react-native": COMPONENTS.web.map((page) => page.slug).filter((slug) => namesIn("packages/react-native/examples").includes(slug)) },
    blocks: {
      web,
      ...Object.fromEntries(NATIVE_IDS.map((id) => [id, blocks.map((block) => block.slug).filter((slug) => nativeBlockFiles(id, slug).length > 0)])),
      "react-native": web.filter((slug) => expo.includes(slug)),
    },
  };
  return `${JSON.stringify(items, null, 1)}\n`;
}

/** `vercel.json` with the redirects of the docs; everything else in it is written by hand. */
export async function vercelJson() {
  const { docsRedirects } = await import("../src/lib/docs-nav");
  return `${JSON.stringify({ ...JSON.parse(fs.readFileSync(VERCEL_FILE, "utf-8")), redirects: docsRedirects() }, null, 2)}\n`;
}

async function write() {
  fs.writeFileSync(ITEMS_FILE, platformItemsJson());
  fs.writeFileSync(NAV_TREE_FILE, await navTreeJson());
  fs.writeFileSync(VERCEL_FILE, await vercelJson());
}

if (process.argv[1]?.endsWith("build-nav.ts")) void write();
