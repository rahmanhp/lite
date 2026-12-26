import type { HTMLLiAttributes, HTMLOlAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";
import type { DataTone } from "../data-utils";

export type TimelineProps = HTMLOlAttributes & {
  /** `split` puts the time to the left of the line where there is room. */
  layout?: "stacked" | "split";
};

export type TimelineItemProps = Omit<HTMLLiAttributes, "title"> & {
  title: RenderNode;
  /** One line under the title. Use the content of the element for anything more. */
  text?: string;
  /** When it happened, as people read it: "9:41 AM", "12 Dec". */
  time?: string;
  /** The same moment for machines, such as "2026-12-12". */
  dateTime?: string;
  /** An icon in a 32px circle. Without one, the item gets a dot. */
  icon?: RenderNode;
  tone?: DataTone;
  /** `current` is where things are now, `upcoming` has not happened: its line is dashed. */
  state?: "done" | "current" | "upcoming";
};
