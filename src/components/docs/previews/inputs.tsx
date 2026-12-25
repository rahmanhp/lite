import type { ReactNode } from "react";
import { onEveryPlatform } from "./every-platform";

/** The inputs, which look the same on every platform but for their corners. */
const INPUTS = [
  "number-input",
  "password-input",
  "search-input",
  "tag-input",
  "phone-input",
  "currency-input",
  "mention-input",
  "time-picker",
  "color-picker",
  "emoji-picker",
  "people-picker",
  "country-picker",
  "rating",
  "inline-edit",
  "copy-field",
  "rich-text-editor",
  "signature-pad",
  "keypad",
  "checkbox-tree",
  "transfer-list",
  "filter-chips",
  "poll",
  "split-button",
] as const;

/** The drawings of the Web tiles, with the corners of the native kits. */
export const INPUT_PREVIEWS: Record<string, ReactNode> = onEveryPlatform(INPUTS);
