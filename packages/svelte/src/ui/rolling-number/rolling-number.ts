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

/** The digits by their place, counted from the end. */
export const places = (chars: string[]) =>
  Object.fromEntries(chars.flatMap((char, i) => (DIGITS.includes(char) ? [[chars.length - i, DIGITS.indexOf(char)]] : []))) as Record<
    number,
    number | undefined
  >;
