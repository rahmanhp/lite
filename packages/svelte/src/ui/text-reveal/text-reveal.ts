import type { HTMLAttributes } from "svelte/elements";
import type { TextTag } from "../effect-utils";

export type TextRevealProps = Omit<HTMLAttributes<HTMLParagraphElement>, "children" | "ref"> & {
  text: string;
  as?: TextTag;
  /** `view`: the words come up one by one, once. `scroll`: they get their color while people scroll. */
  by?: "view" | "scroll";
  /** Milliseconds between two words, for `view`. */
  stagger?: number;
  /** The area that scrolls, for `scroll`. Leave it out for the page. */
  target?: HTMLElement | null;
};
