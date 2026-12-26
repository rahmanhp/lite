import type { HTMLAttributes } from "svelte/elements";
import type { TextTag } from "../effect-utils";

export type TextMorphProps = Omit<HTMLAttributes<HTMLSpanElement>, "children" | "ref"> & {
  text: string;
  as?: TextTag;
};
