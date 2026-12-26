import type { HTMLAttributes } from "svelte/elements";

export type TypingIndicatorProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  /** Text next to the dots, such as "Thinking". */
  label?: string;
  /** What screen readers hear when there is no visible label. */
  "aria-label"?: string;
};
