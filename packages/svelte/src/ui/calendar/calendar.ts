import type { HTMLAttributes } from "svelte/elements";
import { iconButtonVariants } from "../icon-button";

/** The dates of a calendar, without a library: weeks of a month, a range that grows by clicks, keys and what is off. */

export type DateRange = { from: Date | undefined; to?: Date };

/** Days people can't choose: a day, a list, a test, everything before or after a day, or days of the week (0 is Sunday). */
export type DayMatcher = Date | ((day: Date) => boolean) | { before?: Date; after?: Date } | { dayOfWeek: number[] };

export type CalendarMode = "single" | "range";
export type CalendarValue<Mode extends CalendarMode> = Mode extends "range" ? DateRange : Date;

export type CalendarProps<Mode extends CalendarMode> = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  /** One day, or two days and all between them. */
  mode?: Mode;
  value?: CalendarValue<Mode>;
  defaultValue?: CalendarValue<Mode>;
  onValueChange?: (value: CalendarValue<Mode> | undefined) => void;
  /** Keeps a choice: pressing the chosen day again does not clear it. */
  required?: boolean;
  /** The month it opens on. The chosen day's month, or this one, by default. */
  defaultMonth?: Date;
  /** The first and the last month people can go to. */
  startMonth?: Date;
  endMonth?: Date;
  /** The name of the month, or dropdowns for the month and the year. */
  captionLayout?: "label" | "dropdown";
  showOutsideDays?: boolean;
  /** Days people can't choose, such as `[{ before: today }, { dayOfWeek: [0, 6] }]`. */
  disabled?: DayMatcher | DayMatcher[];
  today?: Date;
  /** 0 is Sunday, 1 is Monday. */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** Language of the months and days. */
  locale?: string;
  labels?: Partial<typeof LABELS>;
};

export const LABELS = {
  nav: "Navigation bar",
  previous: "Go to the Previous Month",
  next: "Go to the Next Month",
  month: "Choose the Month",
  year: "Choose the Year",
  today: "today",
  selected: "selected",
};

const NAV = iconButtonVariants({ variant: "ghost", size: "sm" });
export const STYLES = {
  root: "relative flex flex-col gap-4 sm:flex-row",
  dropdown:
    "relative inline-flex h-7 items-center rounded-sm pr-1.5 pl-2 transition-colors hover:bg-muted has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
  select: "absolute inset-0 cursor-pointer appearance-none bg-bg text-fg opacity-0",
  caption: "inline-flex items-center gap-1 text-small font-semibold",
  arrow: `${NAV} text-fg-muted`,
  day: "group/day size-9 p-0 text-center",
  button:
    "flex size-9 cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-muted group-data-[selected=true]/day:hover:bg-primary",
  outside: "text-fg-muted",
  off: "pointer-events-none opacity-50",
  today: "font-semibold text-link",
  selected: "[&>button]:bg-primary [&>button]:text-primary-fg [&>button]:font-regular",
  start: "rounded-l-md bg-primary-subtle",
  end: "rounded-r-md bg-primary-subtle",
  middle: "bg-primary-subtle [&>button]:bg-transparent! [&>button]:text-fg! [&>button]:rounded-none",
};

export const startOfDay = (day: Date) => new Date(day.getFullYear(), day.getMonth(), day.getDate());
export const startOfMonth = (day: Date) => new Date(day.getFullYear(), day.getMonth(), 1);
export const addDays = (day: Date, by: number) => new Date(day.getFullYear(), day.getMonth(), day.getDate() + by);
/** The same day in another month, or its last day when that month is shorter. */
export const addMonths = (day: Date, by: number) => {
  const last = new Date(day.getFullYear(), day.getMonth() + by + 1, 0).getDate();
  return new Date(day.getFullYear(), day.getMonth() + by, Math.min(day.getDate(), last));
};
export const isSame = (a: Date | undefined, b: Date | undefined) =>
  a !== undefined && b !== undefined && startOfDay(a).getTime() === startOfDay(b).getTime();
export const isSameMonth = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
export const isoOf = (day: Date) =>
  `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;

/** The weeks of a month, with the days of its neighbors that fill the first and the last one. */
export function weeksOf(month: Date, firstDay: number) {
  const first = startOfMonth(month);
  const start = addDays(first, -((first.getDay() - firstDay + 7) % 7));
  const count = Math.ceil((Math.round((startOfMonth(addMonths(first, 1)).getTime() - start.getTime()) / 36e5) / 24 - 0.5) / 7);
  return Array.from({ length: count }, (_, week) => Array.from({ length: 7 }, (_, day) => addDays(start, week * 7 + day)));
}

export function matches(day: Date, matcher: DayMatcher | DayMatcher[] | undefined): boolean {
  if (!matcher) return false;
  if (Array.isArray(matcher)) return matcher.some((one) => matches(day, one));
  if (typeof matcher === "function") return matcher(day);
  if (matcher instanceof Date) return isSame(day, matcher);
  if ("dayOfWeek" in matcher) return matcher.dayOfWeek.includes(day.getDay());
  return Boolean((matcher.before && day < startOfDay(matcher.before)) || (matcher.after && day > startOfDay(matcher.after)));
}

/** The range after a click: it starts on one day, grows to the next click, and a click on both its ends clears it. */
export function addToRange(day: Date, range: DateRange | undefined, required = false): DateRange | undefined {
  const { from, to } = range ?? {};
  if (!from) return { from: day, to: day };
  if (!to) return day < from ? { from: day, to: from } : { from, to: day };
  if (isSame(from, day) && isSame(to, day)) return required ? { from, to } : undefined;
  if (isSame(from, day) || isSame(to, day)) return { from: day, to: day };
  return day < from ? { from: day, to } : { from, to: day };
}

/** Where a key moves the focus to, or `undefined` for a key that does nothing here. */
export function moveTo(key: string, shift: boolean, day: Date, firstDay: number, rtl: boolean): Date | undefined {
  const inWeek = (day.getDay() - firstDay + 7) % 7;
  const side = rtl ? -1 : 1;
  switch (key) {
    case "ArrowLeft":
      return shift ? addMonths(day, -side) : addDays(day, -side);
    case "ArrowRight":
      return shift ? addMonths(day, side) : addDays(day, side);
    case "ArrowUp":
      return shift ? addMonths(day, -12) : addDays(day, -7);
    case "ArrowDown":
      return shift ? addMonths(day, 12) : addDays(day, 7);
    case "PageUp":
      return addMonths(day, shift ? -12 : -1);
    case "PageDown":
      return addMonths(day, shift ? 12 : 1);
    case "Home":
      return addDays(day, -inWeek);
    case "End":
      return addDays(day, 6 - inWeek);
  }
}
