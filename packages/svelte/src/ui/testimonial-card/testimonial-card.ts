import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";

export const LABELS = { rating: "{count} of 5 stars" };

export type TestimonialCardProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  /** What the person said, in their own words. */
  children: Snippet;
  name: string;
  /** Their job and company. */
  role?: RenderNode;
  /** An Avatar. */
  avatar?: RenderNode;
  /** The logo of the company. */
  logo?: RenderNode;
  /** Stars, from 1 to 5. */
  rating?: 1 | 2 | 3 | 4 | 5;
  /** Large words without a box, for one quote on its own. */
  size?: "md" | "lg";
  labels?: Partial<typeof LABELS>;
};
