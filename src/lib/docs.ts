import fs from "node:fs";
import path from "node:path";
import { slug } from "github-slugger";
import type { ReactNode } from "react";
import { isValidElement } from "react";
import type { PageNavItem } from "@/components/ui/page-nav";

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

/**
 * Server only, at build time: the `## ` headings of a page's MDX file, for "On this page". Markdown inside a heading
 * (code, emphasis, links) is reduced to its text.
 */
export function getHeadings(key: string): PageNavItem[] {
  const source = fs.readFileSync(path.join(process.cwd(), "src/content/docs", `${key}.mdx`), "utf-8");
  const withoutCode = source.replace(/```[\s\S]*?```/g, "");
  return [...withoutCode.matchAll(/^## (.+)$/gm)].map(([, raw]) => {
    const label = raw
      .replace(/`([^`]*)`/g, "$1")
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/[*_]/g, "")
      .trim();
    return { id: headingId(label), label };
  });
}
