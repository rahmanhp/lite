import { ChevronLeftStrokeIcon, ChevronRightStrokeIcon } from "@liteds/icons-react-native";
import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from "react";
import { ScrollView } from "react-native";
import { useControlled } from "@/lib/controlled";
import { daysBetween, parseLocal, TONES, type DataTone } from "@/lib/data";
import { addDays, dayKey, monthGrid, startOfWeek } from "@/lib/dates";
import { fill } from "@/lib/fill";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Button } from "./button";
import { IconButton } from "./icon-button";
import { Pressable, type PressableProps } from "./pressable";
import { Text } from "./text";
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
export type EventCalendarProps = Omit<BoxProps, "children"> & {
  events: readonly CalendarEvent[];
  /** The day in view, as "2026-12-25". */
  defaultDate?: string;
  view?: CalendarView;
  defaultView?: CalendarView;
  onViewChange?: (view: CalendarView) => void;
  /** Today, as "2026-12-25". */
  today?: string;
  onEventSelect?: (event: CalendarEvent) => void;
  /** Called with the day people tap in the month. Its events show under the month either way. */
  onDaySelect?: (day: string) => void;
  weekStartsOn?: 0 | 1;
  /** The hours of the week view, such as `[7, 20]`. */
  hours?: readonly [number, number];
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
const isLong = (event: Placed) => event.whole || daysBetween(event.from, event.to) > 0;
/** The height of an hour and the width of a day in the week view, in dp. */
const HOUR = 52;
const DAY = 104;

type Shared = {
  all: Placed[];
  date: Date;
  now: Date;
  time: (date: Date) => string;
  fullDay: (date: Date) => string;
  weekday: (date: Date) => string;
  onEventSelect?: (event: CalendarEvent) => void;
  l: Labels;
};

/** Events by month, by week with their hours, or as a list. The month shows dots, with the chosen day under it. */
export function EventCalendar({ events, defaultDate, view: viewProp, defaultView = "month", onViewChange, today, onEventSelect, onDaySelect, weekStartsOn = 1, hours = [7, 20], locale = "en-US", hour12 = true, labels, ...props }: EventCalendarProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const [now] = useState(() => parseLocal(today ?? dayKey(new Date())));
  const [date, setDate] = useState(() => (defaultDate ? parseLocal(defaultDate) : now));
  const [view, setView] = useControlled(viewProp, defaultView, onViewChange);
  const all = events.map(place).sort(byStart);
  const write = (options: Intl.DateTimeFormatOptions) => (day: Date) => new Intl.DateTimeFormat(locale, options).format(day);
  const week = startOfWeek(date, weekStartsOn);
  const short = write({ day: "numeric", month: "short" });
  const title = view === "week" ? `${short(week)} – ${short(addDays(week, 6))}` : write({ month: "long", year: "numeric" })(date);
  const step = (by: number) => {
    if (view === "week") return setDate(addDays(date, by * 7));
    // The 31st of a month before one with 30 days stays in the next month.
    const last = new Date(date.getFullYear(), date.getMonth() + by + 1, 0).getDate();
    setDate(new Date(date.getFullYear(), date.getMonth() + by, Math.min(date.getDate(), last)));
  };
  const shared: Shared = { all, date, now, time: write({ hour: "numeric", minute: "2-digit", hour12 }), fullDay: write({ weekday: "long", day: "numeric", month: "long" }), weekday: write({ weekday: "short" }), onEventSelect, l };
  const span = view === "week" ? l.week : l.month;
  const monthDays = Array.from({ length: new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate() }, (_, i) => new Date(date.getFullYear(), date.getMonth(), i + 1));
  return (
    <Box radius="card" border style={{ overflow: "hidden" }} role="region" aria-label={l.calendar} {...props}>
      <Box gap={2} p={3} style={{ borderBottomWidth: 1, borderColor: colors.line }}>
        <Box row align="center" gap={1}>
          <Box flex pl={1}>
            <Text variant="h5" truncate aria-live="polite">
              {title}
            </Text>
          </Box>
          <Button size="sm" variant="secondary" onPress={() => setDate(now)}>
            {l.today}
          </Button>
          <IconButton size="sm" aria-label={`${l.previous}: ${span}`} onPress={() => step(-1)}>
            <ChevronLeftStrokeIcon />
          </IconButton>
          <IconButton size="sm" aria-label={`${l.next}: ${span}`} onPress={() => step(1)}>
            <ChevronRightStrokeIcon />
          </IconButton>
        </Box>
        <ToggleGroup size="sm" self="start" aria-label={l.view} value={view} onValueChange={(next) => next && setView(next as CalendarView)}>
          {(["month", "week", "list"] as const).map((item) => (
            <ToggleGroupItem key={item} value={item}>
              {l[item]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </Box>
      {view === "month" && (
        <>
          <Month
            {...shared}
            weekStartsOn={weekStartsOn}
            onDay={(day) => {
              setDate(day);
              onDaySelect?.(dayKey(day));
            }}
          />
          <Box style={{ borderTopWidth: 1, borderColor: colors.line }}>
            <List {...shared} days={[date]} />
          </Box>
        </>
      )}
      {view === "week" && <Week {...shared} week={week} hours={hours} hourLabel={write({ hour: "numeric", hour12 })} />}
      {view === "list" && <List {...shared} days={monthDays} />}
    </Box>
  );
}

const when = (event: Placed, { time, l }: Pick<Shared, "time" | "l">) => (event.whole ? l.allDay : daysBetween(event.from, event.to) === 0 ? `${time(event.from)} – ${time(event.to)}` : time(event.from));

function Chip({ event, shared, children, ...props }: Omit<PressableProps, "children"> & { event: Placed; shared: Shared; children: ReactNode }) {
  const { onEventSelect } = shared;
  return (
    <Pressable radius="sm" hitSlop={0} bg={TONES[event.tone ?? "blue"].bg} inert={!onEventSelect} aria-label={[event.title, when(event, shared), event.detail].filter(Boolean).join(", ")} onPress={() => onEventSelect?.(event)} {...props}>
      {children}
    </Pressable>
  );
}

function DayNumber({ day, now, outside }: { day: Date; now: Date; outside?: boolean }) {
  const today = dayKey(day) === dayKey(now);
  return (
    <Box size={28} align="center" justify="center" radius="full" bg={today ? "primary" : undefined}>
      <Text variant="small" tabular weight={today ? "semibold" : "regular"} color={today ? "primaryFg" : outside ? "fgMuted" : "fg"} allowFontScaling={false}>
        {day.getDate()}
      </Text>
    </Box>
  );
}

function Month({ weekStartsOn, onDay, ...shared }: Shared & { weekStartsOn: 0 | 1; onDay: (day: Date) => void }) {
  const { all, date, now, fullDay, weekday, l } = shared;
  const weeks = monthGrid(date, weekStartsOn);
  return (
    <Box p={2}>
      <Box row aria-hidden>
        {weeks[0]!.map((day) => (
          <Box key={dayKey(day)} flex align="center" py={1}>
            <Text variant="caption" color="fgMuted" allowFontScaling={false}>
              {weekday(day)}
            </Text>
          </Box>
        ))}
      </Box>
      {weeks.map((week) => (
        <Box key={dayKey(week[0]!)} row>
          {week.map((day) => {
            const own = all.filter((event) => isOn(event, day));
            const chosen = dayKey(day) === dayKey(date);
            return (
              <Pressable
                key={dayKey(day)}
                flex
                align="center"
                gap={0.5}
                pt={1}
                h={48}
                hitSlop={0}
                radius="md"
                bg={chosen ? "muted" : undefined}
                aria-selected={chosen}
                aria-label={`${fullDay(day)}, ${own.length === 0 ? l.none : own.length === 1 ? l.oneEvent : fill(l.events, { count: own.length })}`}
                onPress={() => onDay(day)}
              >
                <DayNumber day={day} now={now} outside={day.getMonth() !== date.getMonth()} />
                <Box row gap={0.5} h={6}>
                  {own.slice(0, 3).map((event) => (
                    <Box key={event.id} size={6} radius="full" bg={TONES[event.tone ?? "blue"].solid} />
                  ))}
                </Box>
              </Pressable>
            );
          })}
        </Box>
      ))}
    </Box>
  );
}

function List({ days, ...shared }: Shared & { days: Date[] }) {
  const { all, now, fullDay, l } = shared;
  const filled = days.map((day) => ({ day, own: all.filter((event) => isOn(event, day)) })).filter(({ own }) => own.length > 0);
  if (filled.length === 0) {
    return (
      <Text variant="small" color="fgMuted" align="center" style={{ padding: 24 }}>
        {l.none}
      </Text>
    );
  }
  return (
    <Box gap={4} p={3}>
      {filled.map(({ day, own }) => (
        <Box key={dayKey(day)} gap={2}>
          <Text variant="caption" weight="semibold" role="heading" color={dayKey(day) === dayKey(now) ? "link" : "fgMuted"} style={{ paddingHorizontal: 4 }}>
            {fullDay(day)}
          </Text>
          {own.map((event) => {
            const { fg, solid } = TONES[event.tone ?? "blue"];
            return (
              <Chip key={event.id} event={event} shared={shared} row gap={2.5} p={2} pr={3} radius="md">
                <Box w={4} radius="full" bg={solid} />
                <Box flex>
                  <Text variant="small" weight="medium" color={fg}>
                    {event.title}
                  </Text>
                  <Text variant="caption" color={fg}>
                    {when(event, shared)}
                    {event.detail && ` · ${event.detail}`}
                  </Text>
                </Box>
              </Chip>
            );
          })}
        </Box>
      ))}
    </Box>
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

function Week({ week, hours: [open, close], hourLabel, ...shared }: Shared & { week: Date; hours: readonly [number, number]; hourLabel: (date: Date) => string }) {
  const { all, now, date, weekday, fullDay } = shared;
  const colors = useColors();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const days = Array.from({ length: 7 }, (_, i) => addDays(week, i));
  const height = (close - open) * HOUR;
  const at = (moment: Date) => Math.min(height, Math.max(0, (moment.getHours() + moment.getMinutes() / 60 - open) * HOUR));
  const long = days.map((day) => all.filter((event) => isLong(event) && isOn(event, day)));
  // Every day keeps room for the most whole-day events of the week, so the hours line up.
  const head = 40 + Math.max(...long.map((own) => own.length)) * 26 + 4;
  const start = daysBetween(week, date);
  // The week is wider than a phone: start at the chosen day.
  useEffect(() => scroll.current?.scrollTo?.({ x: Math.max(0, start * DAY - 24), animated: false }), [start, week.getTime()]);
  return (
    <Box row>
      <Box w={48} aria-hidden style={{ paddingTop: head, height: head + height }}>
        {Array.from({ length: close - open - 1 }, (_, i) => (
          <Text key={i} variant="captionSm" color="fgMuted" align="right" allowFontScaling={false} style={{ position: "absolute", right: 6, top: head + (i + 1) * HOUR - 7 }}>
            {hourLabel(new Date(2026, 0, 1, open + i + 1))}
          </Text>
        ))}
      </Box>
      <ScrollView ref={scroll} horizontal contentContainerStyle={{ flexGrow: 1 }} onLayout={() => scroll.current?.scrollTo?.({ x: Math.max(0, start * DAY - 24), animated: false })}>
        {days.map((day, d) => (
          <Box key={dayKey(day)} flex style={{ minWidth: DAY, borderLeftWidth: 1, borderColor: colors.line }}>
            <Box style={{ height: head, borderBottomWidth: 1, borderColor: colors.line }} px={1}>
              <Box row align="center" justify="center" gap={1} h={40} accessible role="heading" aria-label={fullDay(day)}>
                <Text variant="caption" color="fgMuted">
                  {weekday(day)}
                </Text>
                <DayNumber day={day} now={now} />
              </Box>
              {long[d]!.map((event) => (
                <Chip key={event.id} event={event} shared={shared} h={24} mb={0.5} px={1.5} justify="center">
                  <Text variant="caption" truncate weight="medium" color={TONES[event.tone ?? "blue"].fg}>
                    {event.title}
                  </Text>
                </Chip>
              ))}
            </Box>
            <Box style={{ height }}>
              {Array.from({ length: close - open - 1 }, (_, i) => (
                <Box key={i} h={1} bg="line" style={{ position: "absolute", left: 0, right: 0, top: (i + 1) * HOUR }} />
              ))}
              {lanes(all.filter((event) => !isLong(event) && isOn(event, day) && at(event.to) > at(event.from))).map(({ event, lane, of }) => {
                const { fg, solid } = TONES[event.tone ?? "blue"];
                const tall = at(event.to) - at(event.from);
                return (
                  <Chip
                    key={event.id}
                    event={event}
                    shared={shared}
                    px={1.5}
                    py={tall > 30 ? 1 : 0}
                    style={{ position: "absolute", top: at(event.from) + 1, height: Math.max(20, tall - 2), left: `${(lane / of) * 100}%`, width: `${100 / of - 2}%`, borderLeftWidth: 3, borderColor: colors[solid as "link"], overflow: "hidden" }}
                  >
                    <Text variant="caption" weight="medium" color={fg} numberOfLines={tall > 60 ? 2 : 1}>
                      {event.title}
                    </Text>
                    {tall > 44 && (
                      <Text variant="captionSm" color={fg} truncate>
                        {shared.time(event.from)}
                      </Text>
                    )}
                  </Chip>
                );
              })}
            </Box>
          </Box>
        ))}
      </ScrollView>
    </Box>
  );
}
