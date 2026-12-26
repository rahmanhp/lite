import type { HTMLAttributes } from "svelte/elements";

export const LABELS = {
  versions: "Versions",
  previous: "Previous version",
  next: "Next version",
  /** The visible place. */
  place: (index: number, count: number) => `${index} of ${count}`,
  /** What screen readers hear after a change. */
  announce: (index: number, count: number) => `Version ${index} of ${count}`,
};

export type BranchSwitcherProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  /** The version on screen, from 0. */
  index: number;
  /** How many versions there are. Renders nothing below 2. */
  count: number;
  onIndexChange?: (index: number) => void;
  labels?: Partial<typeof LABELS>;
};
