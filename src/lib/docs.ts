import fs from "node:fs";
import path from "node:path";
import { slug } from "github-slugger";
import type { ReactNode } from "react";
import { isValidElement } from "react";
import type { PageNavItem } from "@/components/ui/page-nav";
import { DOC_CONTENT } from "@/content/docs";
import { en as copy } from "@/content/en";
import { usedIn } from "./block-code";
import { pageOf } from "./component-pages";
import { type DocEntry, inCategory } from "./docs-nav";
import { PLATFORMS } from "./platforms";
import { onPlatform } from "./switch-platform";

/** Plain text of rendered MDX children, for heading ids. */
export function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return "";
}

/** The id of a section heading; the MDX `h2` and "On this page" both use it, so links always match. */
export function headingId(text: string) {
  return slug(text);
}

/** Whether a page has an MDX file. The others are made from the code (`src/components/docs/generated.tsx`). */
export const isWritten = (entry: DocEntry) => entry.key in DOC_CONTENT;

/** Whether a page has a live preview on top, the buttons under the title and the prompt: every component and block. */
export const hasNewLayout = ({ kind }: DocEntry) => kind === "component" || kind === "block";

/** The headings that a part of a page brings along. */
const BOXES = { InstallBox: copy.docs.install.title, PromptSection: copy.docs.prompt.title, WhenToUse: copy.docs.use.title, MoreComponents: copy.docs.use.more };

/** The headings of a page without a file, in the order its template shows them. */
function generatedHeadings(entry: DocEntry) {
  const t = copy.docs.generated;
  const c = copy.docs.catalog;
  switch (entry.kind) {
    case "component-category":
    case "block-category":
      return [c.headings[entry.section.slug as "components" | "blocks"], ...(otherPlatforms(entry).length > 0 ? [c.elsewhere(entry.label)] : [])];
    case "component":
      return [t.install, ...(pageOf(entry)?.use ? [copy.docs.use.title] : []), copy.docs.prompt.title, t.props, copy.docs.use.more];
    default: {
      const b = copy.docs.blockPage;
      return [copy.docs.install.title, ...(usedIn(entry).length > 0 ? [b.used] : []), b.good, copy.docs.prompt.title, ...(inCategory(entry).length > 1 ? [b.more] : [])];
    }
  }
}

/** The same category, component or block on the other platforms that have it. */
export function otherPlatforms(entry: DocEntry) {
  return PLATFORMS.filter(({ id }) => id !== entry.platform).flatMap(({ id, label }) => {
    const href = onPlatform(entry.href, id);
    return href?.split("/").length === entry.href.split("/").length ? [{ id, label, href }] : [];
  });
}

/**
 * Server only, at build time: the `## ` headings of a page's MDX file, for "On this page". Markdown inside a heading
 * (code, emphasis, links) is reduced to its text. The install box and the prompt bring their own heading.
 */
export function getHeadings(entry: DocEntry): PageNavItem[] {
  if (!isWritten(entry)) return generatedHeadings(entry).map((label) => ({ id: headingId(label), label }));
  const key = entry.key;
  const source = fs.readFileSync(path.join(process.cwd(), "src/content/docs", `${key}.mdx`), "utf-8");
  const withoutCode = source.replace(/```[\s\S]*?```/g, "");
  return [...withoutCode.matchAll(/^## (.+)$|^<(InstallBox|PromptSection|WhenToUse|MoreComponents)\b/gm)].map(([, heading, box]) => {
    const raw = heading ?? (BOXES[box as keyof typeof BOXES]);
    const label = raw
      .replace(/`([^`]*)`/g, "$1")
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/[*_]/g, "")
      .trim();
    return { id: headingId(label), label };
  });
}
