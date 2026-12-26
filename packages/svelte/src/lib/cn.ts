import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";
import * as tokens from "./token-names";

/**
 * tailwind-merge that knows the Lite token names (Tailwind's defaults are removed), so `text-small` and `text-fg`
 * are a size and a color, and a later class wins over an earlier one of the same kind.
 */
const merge = extendTailwindMerge({
  override: {
    theme: {
      color: [...tokens.color],
      text: [...tokens.text],
      radius: [...tokens.radius],
      shadow: [...tokens.shadow],
      blur: [...tokens.blur],
    },
  },
});

/** Joins class names (strings, conditionals, arrays) and resolves conflicting Lite utilities. */
export function cn(...inputs: ClassValue[]) {
  return merge(clsx(inputs));
}
