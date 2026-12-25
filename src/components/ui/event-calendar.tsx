"use client";

import { ChevronLeftStrokeIcon, ChevronRightStrokeIcon } from "@liteds/icons-react";
import { useId, useLayoutEffect, useRef, useState, type ComponentProps, type CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";
import { addDays, dayKey, daysBetween, parseLocal, startOfWeek, THIN_SPACES, toneSoft, toneSolid, type DataTone } from "./data-utils";
import { IconButton } from "./icon-button";
import { fill, useControlled } from "./input-utils";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group";

const LABELS = {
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
type Labels = typeof LABELS;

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

export type EventCalendarProps = Omit<ComponentProps<"section">, "children"> & {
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

type Placed = CalendarEvent & { from: Date; to: Date; whole: boolean };

const place = (event: CalendarEvent): Placed => {
  const whole = !event.start.includes("T");
  const from = parseLocal(event.start);
  const to = event.end ? parseLocal(event.end) : whole ? from : new Date(from.getTime() + 3_600_000);
  return { ...event, from, to, whole };
};
const isOn = (event: Placed, day: Date) => daysBetween(event.from, day) >= 0 && daysBetween(day, event.to) >= 0;
const byStart = (a: Placed, b: Placed) => Number(b.whole) - Number(a.whole) || a.from.getTime() - b.from.getTime() || b.to.getTime() - a.to.getTime();
const ROW = 48;

/** Events by month, by week with their hours, or as a list. Narrow places show the month as dots with the chosen day under it. */
export function EventCalendar({
  events,
  defaultDate,
  view: viewProp,
  defaultView = "month",
  onViewChange,
  today: todayProp,
  onEventSelect,
  onDaySelect,
  weekStartsOn = 1,
  hours = [7, 20],
  locale = "en-US",
  hour12 = true,
  labels,
  className,
  ...props
}: EventCalendarProps) {
  const l = { ...LABELS, ...labels };
  const id = useId();
  const [now] = useState(() => parseLocal(todayProp ?? dayKey(new Date())));
  const [date, setDate] = useState(() => (defaultDate ? parseLocal(defaultDate) : now));
  const [view, setView] = useControlled(viewProp, defaultView, onViewChange);
  const all = events.map(place).sort(byStart);

  const write = (options: Intl.DateTimeFormatOptions) => (day: Date) => new Intl.DateTimeFormat(locale, options).format(day).replace(THIN_SPACES, " ");
  const time = write({ hour: "numeric", minute: "2-digit", hour12 });
  const fullDay = write({ weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const weekday = write({ weekday: "short" });

  const week = startOfWeek(date, weekStartsOn);
  const title = view === "week" ? weekTitle(week, locale) : write({ month: "long", year: "numeric" })(date);
  const step = (by: number) => {
    if (view === "week") return setDate(addDays(date, by * 7));
    // The 31st of a month before one with 30 days stays in the next month.
    const last = new Date(date.getFullYear(), date.getMonth() + by + 1, 0).getDate();
    setDate(new Date(date.getFullYear(), date.getMonth() + by, Math.min(date.getDate(), last)));
  };
  const shared = { all, date, now, setDate, time, fullDay, weekday, onEventSelect, onDaySelect, l };

  return (
    <section data-slot="event-calendar" aria-label={l.calendar} className={cn("@container w-full overflow-hidden rounded-lg border border-line bg-bg text-left", className)} {...props}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line p-3">
        <h3 id={`${id}-title`} aria-live="polite" className="mr-auto pl-1 text-body font-semibold text-fg">
          {title}
        </h3>
        <div className="flex items-center gap-1">
          <IconButton size="sm" aria-label={`${l.previous}: ${view === "week" ? l.week : l.month}`} onClick={() => step(-1)}>
            <ChevronLeftStrokeIcon aria-hidden="true" />
          </IconButton>
          <Button size="sm" variant="secondary" onClick={() => setDate(now)}>
            {l.today}
          </Button>
          <IconButton size="sm" aria-label={`${l.next}: ${view === "week" ? l.week : l.month}`} onClick={() => step(1)}>
            <ChevronRightStrokeIcon aria-hidden="true" />
          </IconButton>
        </div>
        <ToggleGroup type="single" size="sm" aria-label={l.view} value={view} onValueChange={(next) => next && setView(next as CalendarView)}>
          {(["month", "week", "list"] as const).map((item) => (
            <ToggleGroupItem key={item} value={item}>
              {l[item]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      {view === "month" && <Month {...shared} titleId={`${id}-title`} weekStartsOn={weekStartsOn} />}
      {view === "week" && <Week {...shared} week={week} hours={hours} hourLabel={write({ hour: "numeric", hour12 })} />}
      {view === "list" && <List {...shared} days={monthDays(date)} />}
    </section>
  );
}

type Shared = {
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

const monthDays = (date: Date) =>
  Array.from({ length: new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate() }, (_, i) => new Date(date.getFullYear(), date.getMonth(), i + 1));

function weekTitle(week: Date, locale: string) {
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" }).formatRange(week, addDays(week, 6)).replace(THIN_SPACES, " ");
}

const when = (event: Placed, { time, l }: Pick<Shared, "time" | "l">) =>
  event.whole ? l.allDay : daysBetween(event.from, event.to) === 0 ? `${time(event.from)} – ${time(event.to)}` : time(event.from);

function EventChip({ event, shared, className, style, children }: { event: Placed; shared: Shared; className?: string; style?: CSSProperties; children?: React.ReactNode }) {
  const { onEventSelect } = shared;
  const Comp = onEventSelect ? "button" : "div";
  return (
    <Comp
      type={onEventSelect ? "button" : undefined}
      onClick={onEventSelect && (() => onEventSelect(event))}
      title={event.title}
      style={style}
      className={cn("rounded-sm text-left text-caption", onEventSelect && "cursor-pointer transition-[filter] hover:brightness-95 dark:hover:brightness-125", toneSoft[event.tone ?? "blue"], className)}
    >
      {children ?? (
        <>
          <span className="truncate font-medium">{event.title}</span>
          <span className="sr-only">, {when(event, shared)}</span>
        </>
      )}
    </Comp>
  );
}

function Month({ titleId, weekStartsOn, ...shared }: Shared & { titleId: string; weekStartsOn: 0 | 1 }) {
  const { all, date, now, setDate, fullDay, weekday, time, onDaySelect, l } = shared;
  const first = startOfWeek(new Date(date.getFullYear(), date.getMonth(), 1), weekStartsOn);
  const days = monthDays(date);
  const weeks = Math.ceil((daysBetween(first, days[days.length - 1]) + 1) / 7);
  const count = (n: number) => (n === 0 ? l.none : n === 1 ? l.oneEvent : fill(l.events, { count: n }));
  return (
    <>
      <table aria-labelledby={titleId} className="w-full table-fixed border-collapse">
        <thead>
          <tr>
            {Array.from({ length: 7 }, (_, i) => (
              <th key={i} scope="col" className="h-8 text-center text-caption font-medium text-fg-muted">
                {weekday(addDays(first, i))}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: weeks }, (_, w) => (
            <tr key={w} className="border-t border-line">
              {Array.from({ length: 7 }, (_, d) => {
                const day = addDays(first, w * 7 + d);
                const own = all.filter((event) => isOn(event, day));
                const outside = day.getMonth() !== date.getMonth();
                const isToday = dayKey(day) === dayKey(now);
                const chosen = dayKey(day) === dayKey(date);
                const number = cn(
                  "inline-flex size-6 items-center justify-center rounded-full text-caption tabular-nums",
                  isToday ? "bg-primary font-semibold text-primary-fg" : outside ? "text-fg-muted" : "text-fg",
                );
                const shown = own.length > 3 ? 2 : 3;
                return (
                  <td key={d} aria-current={isToday ? "date" : undefined} className={cn("h-14 border-l border-line p-0 align-top first:border-l-0 @min-[40rem]:h-28", outside && "bg-surface")}>
                    {/* Narrow: the day is a button with dots, and its events are listed under the month. */}
                    <button
                      type="button"
                      aria-pressed={chosen}
                      aria-label={`${fullDay(day)}, ${count(own.length)}`}
                      onClick={() => setDate(day)}
                      className={cn("flex h-14 w-full cursor-pointer flex-col items-center gap-1 pt-1.5 -outline-offset-2 @min-[40rem]:hidden", chosen && "bg-muted")}
                    >
                      <span className={number}>{day.getDate()}</span>
                      <span className="flex h-1.5 gap-0.5">
                        {own.slice(0, 3).map((event) => (
                          <span key={event.id} className={cn("size-1.5 rounded-full", toneSolid[event.tone ?? "blue"])} />
                        ))}
                      </span>
                    </button>
                    <div className="hidden h-full flex-col gap-0.5 p-1 @min-[40rem]:flex">
                      {onDaySelect ? (
                        <button type="button" aria-label={`${fullDay(day)}, ${count(own.length)}`} onClick={() => onDaySelect(dayKey(day))} className={cn(number, "cursor-pointer transition-colors", !isToday && "hover:bg-muted")}>
                          {day.getDate()}
                        </button>
                      ) : (
                        <span className={number}>{day.getDate()}</span>
                      )}
                      {own.slice(0, shown).map((event) => {
                        const long = event.whole || daysBetween(event.from, event.to) > 0;
                        return long ? (
                          <EventChip key={event.id} event={event} shared={shared} className="flex h-5 w-full items-center px-1.5" />
                        ) : (
                          <EventChip key={event.id} event={event} shared={shared} className="flex h-5 w-full items-center gap-1 bg-transparent px-1 text-fg hover:bg-muted">
                            <span aria-hidden="true" className={cn("size-1.5 shrink-0 rounded-full", toneSolid[event.tone ?? "blue"])} />
                            <span className="min-w-0 truncate">{event.title}</span>
                            <span className="sr-only">, {time(event.from)}</span>
                          </EventChip>
                        );
                      })}
                      {own.length > shown && <span className="px-1.5 text-caption text-fg-muted">{fill(l.more, { count: own.length - shown })}</span>}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="border-t border-line @min-[40rem]:hidden">
        <List {...shared} days={[date]} />
      </div>
    </>
  );
}

function List({ days, ...shared }: Shared & { days: Date[] }) {
  const { all, now, fullDay, l } = shared;
  const filled = days.map((day) => ({ day, own: all.filter((event) => isOn(event, day)) })).filter(({ own }) => own.length > 0);
  if (filled.length === 0) return <p className="px-4 py-10 text-center text-small text-fg-muted">{l.none}</p>;
  return (
    <div className="flex flex-col">
      {filled.map(({ day, own }) => (
        <div key={dayKey(day)} className="border-b border-line p-3 last:border-b-0">
          <h4 className={cn("px-1 pb-2 text-caption font-semibold", dayKey(day) === dayKey(now) ? "text-link" : "text-fg-muted")}>{fullDay(day)}</h4>
          <ul role="list" className="flex flex-col gap-1">
            {own.map((event) => (
              <li key={event.id}>
                <EventChip event={event} shared={shared} className="flex w-full items-start gap-3 bg-transparent p-2 text-fg hover:bg-muted">
                  <span aria-hidden="true" className={cn("w-1 shrink-0 self-stretch rounded-full", toneSolid[event.tone ?? "blue"])} />
                  <span className="flex min-w-0 flex-col">
                    <span className="text-small font-medium">{event.title}</span>
                    <span className="text-caption text-fg-muted">
                      {when(event, shared)}
                      {event.detail && ` · ${event.detail}`}
                    </span>
                  </span>
                </EventChip>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** Events at the same time share the width of the day: each gets a lane, and knows how many there are. */
function lanes(events: Placed[]) {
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

function Week({ week, hours: [open, close], hourLabel, ...shared }: Shared & { week: Date; hours: [number, number]; hourLabel: (date: Date) => string }) {
  const { all, now, weekday, fullDay, l } = shared;
  const box = useRef<HTMLDivElement>(null);
  const days = Array.from({ length: 7 }, (_, i) => addDays(week, i));
  const isLong = (event: Placed) => event.whole || daysBetween(event.from, event.to) > 0;
  const long = all.filter((event) => isLong(event) && days.some((day) => isOn(event, day)));
  const height = (close - open) * ROW;
  const at = (date: Date) => Math.min(height, Math.max(0, (date.getHours() + date.getMinutes() / 60 - open) * ROW));
  // On a narrow width the week scrolls: start at the chosen day.
  useLayoutEffect(() => {
    const el = box.current;
    const day = el?.querySelector<HTMLElement>("[data-chosen]");
    if (el && day) el.scrollLeft = day.offsetLeft - 48;
  }, [week.getTime()]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div ref={box} role="region" aria-label={l.week} tabIndex={0} className="relative max-h-130 overflow-auto -outline-offset-2">
      <div className="grid min-w-160 grid-cols-[3rem_repeat(7,minmax(0,1fr))]">
        <div className="sticky top-0 left-0 z-30 border-b border-line bg-bg" />
        {days.map((day) => {
          const isToday = dayKey(day) === dayKey(now);
          return (
            <div key={dayKey(day)} data-chosen={dayKey(day) === dayKey(shared.date) ? "" : undefined} className="sticky top-0 z-20 flex min-h-12 flex-col gap-1 border-b border-l border-line bg-bg p-1">
              <h4 className="flex items-center justify-center gap-1.5 py-1 text-caption font-medium text-fg-muted">
                <span className="sr-only">{fullDay(day)}</span>
                <span aria-hidden="true">{weekday(day)}</span>
                <span aria-hidden="true" className={cn("inline-flex size-6 items-center justify-center rounded-full tabular-nums", isToday ? "bg-primary font-semibold text-primary-fg" : "text-fg")}>
                  {day.getDate()}
                </span>
              </h4>
              {long
                .filter((event) => isOn(event, day))
                .map((event) => (
                  <EventChip key={event.id} event={event} shared={shared} className="flex h-5 w-full items-center px-1.5" />
                ))}
            </div>
          );
        })}
        <div aria-hidden="true" className="sticky left-0 z-10 bg-bg" style={{ height }}>
          {Array.from({ length: close - open - 1 }, (_, i) => (
            <span key={i} className="absolute right-1.5 -translate-y-1/2 text-caption-sm text-fg-muted tabular-nums" style={{ top: (i + 1) * ROW }}>
              {hourLabel(new Date(2026, 0, 1, open + i + 1))}
            </span>
          ))}
        </div>
        {days.map((day) => (
          <div key={dayKey(day)} className="relative border-l border-line" style={{ height, backgroundImage: "linear-gradient(to bottom, var(--color-line) 1px, transparent 1px)", backgroundSize: `100% ${ROW}px`, backgroundPosition: "0 -1px" }}>
            {lanes(all.filter((event) => !isLong(event) && isOn(event, day) && at(event.to) > at(event.from))).map(({ event, lane, of }) => (
              <EventChip
                key={event.id}
                event={event}
                shared={shared}
                className="absolute flex flex-col overflow-hidden border border-bg px-1.5 py-0.5"
                style={{ top: at(event.from), height: Math.max(22, at(event.to) - at(event.from)), left: `${(lane / of) * 100}%`, width: `${100 / of}%` }}
              >
                <span className="truncate font-medium">{event.title}</span>
                {at(event.to) - at(event.from) >= 40 && (
                  <span aria-hidden="true" className="truncate">
                    {shared.time(event.from)}
                  </span>
                )}
                <span className="sr-only">, {when(event, shared)}</span>
              </EventChip>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
