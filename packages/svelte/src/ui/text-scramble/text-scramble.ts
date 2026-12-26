import type { HTMLAttributes } from "svelte/elements";
import type { TextTag } from "../effect-utils";

export const LETTERS = "abcdefghijklmnopqrstuvwxyz0123456789#%&*+=";

export type TextScrambleProps = Omit<HTMLAttributes<HTMLSpanElement>, "children" | "ref"> & {
  text: string;
  as?: TextTag;
  /** Starts when the text comes on the screen, or when the mouse is on it. A new text always starts it. */
  trigger?: "view" | "hover";
  /** Milliseconds until every letter is right. */
  duration?: number;
  /** The signs it picks from. */
  letters?: string;
};
