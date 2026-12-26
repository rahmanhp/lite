import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";

export type PageHeaderProps = Omit<HTMLAttributes<HTMLElement>, "title"> & {
  title: RenderNode;
  /** One or two sentences under the title. */
  description?: RenderNode;
  /** Above the title: a Breadcrumb or a PageHeaderBack. */
  nav?: RenderNode;
  /** Before the title: an Avatar or an icon, 40px. */
  media?: RenderNode;
  /** After the title: a Badge with the state of the page. */
  status?: RenderNode;
  /** Small facts in a row under the description: an owner, a date. */
  meta?: RenderNode;
  /** The buttons of the page, with the primary one last. */
  actions?: RenderNode;
  /** The heading level of the title. */
  as?: "h1" | "h2" | "h3";
  /** Tabs under the header; they stand on its line. */
  children?: Snippet;
};
