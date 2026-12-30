/**
 * Writes `src/content/docs/nav-tree.json`: the ready pages of `nav.ts` with only the labels and URLs that the sidebar and
 * the search need. They import it, so it ships once as a cached script instead of inside every page.
 * Run `npm run nav` after a change to `nav.ts` (a unit test fails when the file is stale).
 */
import fs from "node:fs";
import path from "node:path";
import { getNavTree } from "../src/lib/docs-nav";

/** One line per page without children, so a change to one page is a change to one line. */
export function navTreeJson() {
  const json = JSON.stringify(getNavTree(), null, 1);
  return `${json.replace(/\{\s+"label": (".*"),\s+"href": (.*),\s+"items": \[\]\s+\}/g, '{ "label": $1, "href": $2, "items": [] }')}\n`;
}

export const NAV_TREE_FILE = path.join(process.cwd(), "src/content/docs/nav-tree.json");

if (process.argv[1]?.endsWith("build-nav.ts")) fs.writeFileSync(NAV_TREE_FILE, navTreeJson());
