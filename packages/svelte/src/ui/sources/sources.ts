import type { HTMLButtonAttributes, HTMLOlAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";

export type Source = {
  /** The name of the page or file. */
  title: string;
  /** Where it opens. Leave it out for a source without a link. */
  href?: string;
  /** Where it lives, such as "lite.design/guides" or "brief.pdf, page 4". Taken from `href` when left out. */
  address?: string;
  /** Icon of the site. The first letter of the title when left out. */
  icon?: RenderNode;
};

export const LABELS = {
  count: (count: number) => (count === 1 ? "1 source" : `${count} sources`),
  list: "Sources",
  mark: (number: number, title: string) => `Source ${number}, ${title}`,
  newTab: "opens in a new tab",
};

export const TONES = ["bg-primary-subtle text-link", "bg-success-subtle text-success", "bg-warning-subtle text-warning"];

export type SourceListProps = HTMLOlAttributes & { items: Source[]; labels?: Partial<typeof LABELS> };

export type SourcesProps = Omit<HTMLButtonAttributes, "children"> & {
  items: Source[];
  /** Opens the list from outside. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  labels?: Partial<typeof LABELS>;
};

export type SourceMarkProps = Omit<HTMLButtonAttributes, "children"> & {
  source: Source;
  /** The place of the source in the list, from 1. */
  number?: number;
  labels?: Partial<typeof LABELS>;
};
