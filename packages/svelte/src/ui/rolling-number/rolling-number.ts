import type { HTMLAttributes } from "svelte/elements";

export type RollingNumberProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
  value: number;
  /** How the number is written: `{ style: "currency", currency: "USD" }`, `{ notation: "compact" }`… */
  format?: Intl.NumberFormatOptions;
  locale?: string;
  prefix?: string;
  suffix?: string;
};

export const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
