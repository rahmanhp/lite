import type { FieldInputProps, FieldSize } from "../input-utils";

export const LABELS = { decrease: "Decrease", increase: "Increase" };

export type NumberInputProps = Omit<FieldInputProps, "min" | "max" | "step"> & {
  value?: number | null;
  defaultValue?: number | null;
  /** `null` when the field is empty. */
  onValueChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  /** How much a button or an arrow key adds. Page Up and Page Down add ten steps. */
  step?: number;
  size?: FieldSize;
  /** A unit after the number, such as "kg". */
  suffix?: string;
  labels?: Partial<typeof LABELS>;
};

export const HOLD_DELAY = 400;

export const HOLD_EVERY = 60;

export const decimals = (n: number) => String(n).split(".")[1]?.length ?? 0;
