import { HeartSolidIcon, StarSolidIcon } from "@liteds/icons-svelte";
import type { HTMLAttributes } from "svelte/elements";

export const LABELS = { rating: "Rating", item: "{value} of {max}", value: "{value} out of {max}" };

export const SIZES = { sm: "size-4", md: "size-5", lg: "size-7" } as const;

export const ICONS = { star: StarSolidIcon, heart: HeartSolidIcon };

export type RatingProps = Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onchange" | "children"> & {
  /** 0 means no rating yet. With `readOnly`, parts of a star show too, such as 4.3. */
  value?: number;
  defaultValue?: number;
  /** Called with 0 when people press the rating they already gave. */
  onValueChange?: (value: number) => void;
  max?: number;
  size?: keyof typeof SIZES;
  icon?: keyof typeof ICONS;
  /** Shows a score instead of asking for one. */
  readOnly?: boolean;
  disabled?: boolean;
  /** Name of the form field. */
  name?: string;
  labels?: Partial<typeof LABELS>;
};
