import type { HTMLAttributes } from "svelte/elements";
import type { RenderNode } from "@/lib/node";

export const LABELS = { keypad: "Keypad", delete: "Delete", entered: "{count} of {length} digits entered", point: "Decimal point" };

export const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

export type KeypadProps = Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onchange" | "children"> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Digits in a code. Shows a dot for each one and stops there. Without it, any number can be typed. */
  length?: number;
  /** Called when the last digit of a code is in. */
  onComplete?: (value: string) => void;
  /** The code was wrong: the dots turn red and shake. Empty the value to try again. */
  invalid?: boolean;
  disabled?: boolean;
  /** Adds a decimal point in the free corner, for amounts. */
  decimal?: boolean;
  /** Your own key in the free corner, such as a fingerprint button. */
  extraKey?: RenderNode;
  labels?: Partial<typeof LABELS>;
};
