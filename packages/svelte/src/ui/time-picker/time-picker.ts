import type { FieldSize } from "../input-utils";

export const LABELS = { hour: "Hour", minute: "Minute", period: "AM or PM", am: "AM", pm: "PM", open: "Choose a time" };

export type Parts = { hour: number | null; minute: number | null };

export const parse = (value: string): Parts => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value);
  return match ? { hour: Number(match[1]) % 24, minute: Number(match[2]) % 60 } : { hour: null, minute: null };
};

export const two = (n: number) => String(n).padStart(2, "0");

export type ColumnProps = {
  label: string;
  options: { value: number; text: string }[];
  value: number | null;
  onPick: (value: number) => void;
};

export type TimePickerProps = {
  /** 24-hour time, such as "14:30". Empty until hour and minute are both filled in. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** 12-hour clock with AM and PM, or 24-hour. The value is 24-hour either way. */
  hour12?: boolean;
  /** Minutes between two options in the panel. People can type any minute. */
  step?: number;
  size?: FieldSize;
  /** Id of the hour field, for a Label with `htmlFor`. */
  id?: string;
  name?: string;
  disabled?: boolean;
  class?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean | "true" | "false";
  labels?: Partial<typeof LABELS>;
};

export type SegmentProps = {
  ref?: HTMLInputElement | null;
  id?: string;
  label: string;
  min: number;
  max: number;
  value: number | null;
  disabled: boolean;
  invalid?: boolean | "true" | "false";
  describedBy?: string;
  onChange: (value: number | null) => void;
  onStep: (by: 1 | -1) => void;
  onBefore: () => void;
  onAfter: () => void;
};
