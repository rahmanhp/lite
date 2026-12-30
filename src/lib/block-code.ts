import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { componentOn } from "./component-pages";
import type { DocEntry } from "./docs-nav";

/** Server only, at build time: the code of a web block, or null for the few blocks that are native alone. */
export function webBlockCode(slug: string) {
  const file = path.join(/*turbopackIgnore: true*/ process.cwd(), "src/components/blocks", `${slug}.tsx`);
  return existsSync(file) ? readFileSync(file, "utf8").trimEnd() : null;
}

/** The Lite components that a file imports, by the names of their files. */
export const importsOf = (code: string) => [...new Set([...code.matchAll(/from "@\/components\/ui\/([\w-]+)"/g)].map(([, name]) => name))];

/** The pages of the components of a block, on the platform of its page. */
export const usedIn = ({ slug, platform }: DocEntry) => [...new Set(importsOf(webBlockCode(slug) ?? "").flatMap((name) => componentOn(platform, name)?.key ?? []))];
