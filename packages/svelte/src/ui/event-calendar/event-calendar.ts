import type { HTMLAttributes } from "svelte/elements";
import { addDays, type DataTone, daysBetween, parseLocal, THIN_SPACES } from "../data-utils";

export const LABELS = {
  calendar: "Calendar",
  view: "View",
  month: "Month",
  week: "Week",
  list: "List",
  today: "Today",
  previous: "Previous",
  next: "Next",
  more: "{count} more",
  allDay: "All day",
  none: "Nothing planned",
  events: "{count} events",
  oneEvent: "1 event",
};

export type Labels = typeof LABELS;

export type CalendarView = "month" | "week" | "list";

export type CalendarEvent = {
  id: string;
  title: string;
  /** "2026-12-25" for a whole day, "2026-12-25T09:30" for a time, both in the time zone of the person who looks. */
  start: string;
  /** The end of the last day or the time it ends. Left out: that day, or one hour. */
  end?: string;
  tone?: DataTone;
  /** Shown in the list, such as a place. */
  detail?: string;
};

export type EventCalendarProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  events: CalendarEvent[];
  /** The day in view, as "2026-12-25". */
  defaultDate?: string;
  view?: CalendarView;
  defaultView?: CalendarView;
  onViewChange?: (view: CalendarView) => void;
  /** Today, as "2026-12-25". Pass it when the page is rendered on a server, so both sides agree. */
  today?: string;
  onEventSelect?: (event: CalendarEvent) => void;
  /** Makes the days buttons, to add an event on that day. */
  onDaySelect?: (day: string) => void;
  weekStartsOn?: 0 | 1;
  /** The hours of the week view, such as `[7, 20]`. */
  hours?: [number, number];
  locale?: string;
  hour12?: boolean;
  labels?: Partial<Labels>;
};

export type Placed = CalendarEvent & { from: Date; to: Date; whole: boolean };

export const place = (event: CalendarEvent): Placed => {
  const whole = !event.start.includes("T");
  const from = parseLocal(event.start);
  const to = event.end ? parseLocal(event.end) : whole ? from : new Date(from.getTime() + 3_600_000);
  return { ...event, from, to, whole };
};

export const isOn = (event: Placed, day: Date) => daysBetween(event.from, day) >= 0 && daysBetween(day, event.to) >= 0;

export const byStart = (a: Placed, b: Placed) =>
  Number(b.whole) - Number(a.whole) || a.from.getTime() - b.from.getTime() || b.to.getTime() - a.to.getTime();

export const ROW = 48;

export type Shared = {
  all: Placed[];
  date: Date;
  now: Date;
  setDate: (date: Date) => void;
  time: (date: Date) => string;
  fullDay: (date: Date) => string;
  weekday: (date: Date) => string;
  onEventSelect?: (event: CalendarEvent) => void;
  onDaySelect?: (day: string) => void;
  l: Labels;
};

export const monthDays = (date: Date) =>
  Array.from(
    { length: new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate() },
    (_, i) => new Date(date.getFullYear(), date.getMonth(), i + 1),
  );

export function weekTitle(week: Date, locale: string) {
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" })
    .formatRange(week, addDays(week, 6))
    .replace(THIN_SPACES, " ");
}

export const when = (event: Placed, { time, l }: Pick<Shared, "time" | "l">) =>
  event.whole ? l.allDay : daysBetween(event.from, event.to) === 0 ? `${time(event.from)} – ${time(event.to)}` : time(event.from);

/** Events at the same time share the width of the day: each gets a lane, and knows how many there are. */
export function lanes(events: Placed[]) {
  const out: { event: Placed; lane: number; of: number }[] = [];
  let group: typeof out = [];
  let until = 0;
  const close = () => {
    const of = Math.max(0, ...group.map((item) => item.lane)) + 1;
    for (const item of group) out.push({ ...item, of });
    group = [];
  };
  for (const event of [...events].sort((a, b) => a.from.getTime() - b.from.getTime())) {
    if (event.from.getTime() >= until) close();
    const busy = group.filter((item) => item.event.to > event.from).map((item) => item.lane);
    let lane = 0;
    while (busy.includes(lane)) lane += 1;
    group.push({ event, lane, of: 1 });
    until = Math.max(group.length === 1 ? 0 : until, event.to.getTime());
  }
  close();
  return out;
}
