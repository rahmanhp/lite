import fs from "node:fs";
import path from "node:path";
import { slug } from "github-slugger";
import type { ReactNode } from "react";
import { isValidElement } from "react";
import type { PageNavItem } from "@/components/ui/page-nav";
import { DOC_CONTENT } from "@/content/docs";
import { en as copy } from "@/content/en";
import { type DocEntry, inCategory } from "./docs-nav";
import { blockPages } from "@/content/previews";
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

/**
 * Whether a page has the new layout: a live preview on top, the install box, then the sections. Button and Sign in are
 * the first; once every component and block page has it, this check can go.
 */
export const hasNewLayout = ({ kind, slug, platform }: DocEntry) =>
  (kind === "component" && slug === "button") || (kind === "block" && platform === "web" && slug in blockPages);

/** The headings of a page without a file, in the order its template shows them. */
function generatedHeadings(entry: DocEntry) {
  const t = copy.docs.generated;
  const c = copy.docs.catalog;
  switch (entry.kind) {
    case "component-category":
    case "block-category":
      return [c.headings[entry.section.slug as "components" | "blocks"], ...(otherPlatforms(entry).length > 0 ? [c.elsewhere(entry.label)] : [])];
    case "component":
      return hasNewLayout(entry) ? [t.install, copy.docs.prompt.title, t.props] : [t.install, t.example, t.props];
    default: {
      if (hasNewLayout(entry)) {
        const b = copy.docs.blockPage;
        return [copy.docs.install.title, b.used, b.good, copy.docs.prompt.title, b.more];
      }
      const more = inCategory(entry).length > 1 ? [t.more(entry.parents.at(-1)!.label)] : [];
      return entry.platform === "web" ? [t.preview, t.install, ...more] : [...(entry.platform === "react-native" ? [t.install] : []), t.code, ...more];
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
  return [...withoutCode.matchAll(/^## (.+)$|^<(InstallBox|PromptSection)\b/gm)].map(([, heading, box]) => {
    const raw = heading ?? (box === "InstallBox" ? copy.docs.install.title : copy.docs.prompt.title);
    const label = raw
      .replace(/`([^`]*)`/g, "$1")
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/[*_]/g, "")
      .trim();
    return { id: headingId(label), label };
  });
}
