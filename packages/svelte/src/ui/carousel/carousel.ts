import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";

export const LABELS = { previous: "Previous slide", next: "Next slide", slide: "{index} of {total}", go: "Go to slide {index}" };

export type CarouselProps<T> = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  /** What the slides show. */
  items: readonly T[];
  /** Shows one slide. */
  children: Snippet<[T, number]>;
  /** What the slides are, such as "Photos of the room". */
  "aria-label": string;
  /** Slides next to each other where there is room. Narrow places always show one, with a bit of the next. */
  perView?: 1 | 2 | 3;
  /** Dots under the slides. */
  dots?: boolean;
  onSlideChange?: (index: number) => void;
  labels?: Partial<typeof LABELS>;
};

export const WIDTHS = {
  1: "basis-full",
  2: "basis-[88%] @min-[36rem]:basis-[calc((100%-1rem)/2)]",
  3: "basis-[88%] @min-[36rem]:basis-[calc((100%-1rem)/2)] @min-[52rem]:basis-[calc((100%-2rem)/3)]",
};
