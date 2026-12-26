import type { HTMLAttributes } from "svelte/elements";

export type TypewriterProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
  /** The words or sentences it types, one after the other. */
  words: string[];
  /** Milliseconds for a letter. Erasing takes half of it. */
  speed?: number;
  /** Milliseconds a finished word stays. */
  pause?: number;
  /** Starts again after the last one. Without it, the last one stays. */
  loop?: boolean;
  /** Hides the cursor. */
  hideCursor?: boolean;
};
