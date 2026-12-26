import type { CalendarMode, CalendarValue } from "../calendar/calendar";

export type DatePickerProps<Mode extends CalendarMode> = {
  mode?: Mode;
  value?: CalendarValue<Mode>;
  defaultValue?: CalendarValue<Mode>;
  onValueChange?: (value: CalendarValue<Mode> | undefined) => void;
  /** Shown when nothing is picked. */
  placeholder: string;
  /** Formats the picked value for the trigger; defaults to the reader's locale. */
  format?: (date: Date) => string;
  disabled?: boolean;
  /** Accessible name of the trigger. */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  class?: string;
};

export const defaultFormat = (date: Date) =>
  new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(date);

export const triggerClass =
  "flex h-9 w-full min-w-0 cursor-pointer items-center gap-2 rounded-md border border-line bg-bg px-3 text-left text-small text-fg transition-colors hover:border-line-strong focus-visible:border-link focus-visible:ring-1 focus-visible:ring-link focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-muted disabled:text-fg-subtle data-[state=open]:border-link";

export const panelClass =
  "z-50 rounded-lg border border-line bg-bg p-3 shadow-md outline-none data-[state=open]:animate-pop-in data-[state=closed]:animate-pop-out";
