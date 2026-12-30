import type { HTMLAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";

export const LABELS = { slider: "Compare the images", before: "Before", after: "After", value: "{value}% {before}" };

export type ImageCompareProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  /** The first image, on the left: an `<img>` with an `alt`, or anything of the same size. */
  before: RenderNode;
  after: RenderNode;
  /** Where the line starts, from 0 to 100. */
  defaultPosition?: number;
  /** The names of the two sides, in the corners. */
  tags?: boolean;
  labels?: Partial<typeof LABELS>;
};

export const LAYER = "absolute inset-0 [&>*]:size-full [&>img]:pointer-events-none [&>img]:object-cover";

export const TAG =
  "absolute top-3 rounded-sm bg-material-scrim px-2 py-1 text-caption font-medium text-(--liteds-white) transition-opacity";
