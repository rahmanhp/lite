import { NgTemplateOutlet } from "@angular/common";
import { booleanAttribute, Component, computed, input, linkedSignal, model } from "@angular/core";
import { chevronLeftStrokeIcon, chevronRightStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { hostElement, range, uid, watchDrawn } from "@/lib/reactive";
import { useFilled } from "@/lib/render";
import { Button } from "./button";
import { addDays, type DataTone, dayKey, daysBetween, parseLocal, startOfWeek, THIN_SPACES, toneSoft, toneSolid } from "./data-utils";
import { IconButton } from "./icon-button";
import { fill } from "./input-utils";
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

const VIEWS = ["month", "week", "list"] as const;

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

type Placed = CalendarEvent & { from: Date; to: Date; whole: boolean };

const place = (event: CalendarEvent): Placed => {
  const whole = !event.start.includes("T");
  const from = parseLocal(event.start);
  const to = event.end ? parseLocal(event.end) : whole ? from : new Date(from.getTime() + 3_600_000);
  return { ...event, from, to, whole };
};

const isOn = (event: Placed, day: Date) => daysBetween(event.from, day) >= 0 && daysBetween(day, event.to) >= 0;

const isLong = (event: Placed) => event.whole || daysBetween(event.from, event.to) > 0;

const byStart = (a: Placed, b: Placed) =>
  Number(b.whole) - Number(a.whole) || a.from.getTime() - b.from.getTime() || b.to.getTime() - a.to.getTime();

const ROW = 48;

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
  Array.from(
    { length: new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate() },
    (_, i) => new Date(date.getFullYear(), date.getMonth(), i + 1),
  );

function weekTitle(week: Date, locale: string) {
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" })
    .formatRange(week, addDays(week, 6))
    .replace(THIN_SPACES, " ");
}

const when = (event: Placed, { time, l }: Pick<Shared, "time" | "l">) =>
  event.whole ? l.allDay : daysBetween(event.from, event.to) === 0 ? `${time(event.from)} – ${time(event.to)}` : time(event.from);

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

@Component({
  selector: "lite-event-calendar-event-chip",
  imports: [NgTemplateOutlet],
  host: { style: "display: contents" },
  template: `
    <ng-template #children><ng-content /></ng-template>
    <ng-template #inside>
      @if (filled(children)) {
        <ng-container [ngTemplateOutlet]="children" />
      } @else {
        <span class="truncate font-medium">{{ event().title }}</span
        ><span class="sr-only">, {{ when(event(), shared()) }}</span>
      }
    </ng-template>
    @if (shared().onEventSelect) {
      <button type="button" (click)="shared().onEventSelect?.(event())" [attr.title]="event().title" [style]="place()" [class]="classes()">
        <ng-container [ngTemplateOutlet]="inside" />
      </button>
    } @else {
      <div [attr.title]="event().title" [style]="place()" [class]="classes()"><ng-container [ngTemplateOutlet]="inside" /></div>
    }
  `,
})
class EventChip {
  readonly event = input.required<Placed>();
  readonly shared = input.required<Shared>();
  readonly place = input<Record<string, string | number>>();
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "rounded-sm text-left text-caption",
      this.shared().onEventSelect && "cursor-pointer transition-[filter] hover:brightness-95 dark:hover:brightness-125",
      toneSoft[this.event().tone ?? "blue"],
      this.userClass(),
    ),
  );
  protected readonly when = when;
  protected readonly filled = useFilled();
}

@Component({
  selector: "lite-event-calendar-list",
  imports: [EventChip],
  host: { style: "display: contents" },
  template: `
    @if (filled().length === 0) {
      <p class="px-4 py-10 text-center text-small text-fg-muted">{{ shared().l.none }}</p>
    } @else {
      <div class="flex flex-col">
        @for (item of filled(); track dayKey(item.day)) {
          @let day = item.day; @let own = item.own;
          <div class="border-b border-line p-3 last:border-b-0">
            <h4 [class]="cn('px-1 pb-2 text-caption font-semibold', dayKey(day) === dayKey(shared().now) ? 'text-link' : 'text-fg-muted')">
              {{ shared().fullDay(day) }}
            </h4>
            <ul role="list" class="flex flex-col gap-1">
              @for (event of own; track event.id) {
                <li>
                  <lite-event-calendar-event-chip
                    [event]="event"
                    [shared]="shared()"
                    class="flex w-full items-start gap-3 bg-transparent p-2 text-fg hover:bg-muted"
                  >
                    <span aria-hidden="true" [class]="cn('w-1 shrink-0 self-stretch rounded-full', toneSolid[event.tone ?? 'blue'])"></span>
                    <span class="flex min-w-0 flex-col">
                      <span class="text-small font-medium">{{ event.title }}</span>
                      <span class="text-caption text-fg-muted"
                        >{{ when(event, shared()) + (event.detail ? " · " + event.detail : "") }}
                      </span>
                    </span>
                  </lite-event-calendar-event-chip>
                </li>
              }
            </ul>
          </div>
        }
      </div>
    }
  `,
})
class List {
  readonly shared = input.required<Shared>();
  readonly days = input.required<Date[]>();
  protected readonly filled = computed(() =>
    this.days()
      .map((day) => ({ day, own: this.shared().all.filter((event) => isOn(event, day)) }))
      .filter(({ own }) => own.length > 0),
  );
  protected readonly dayKey = dayKey;
  protected readonly cn = cn;
  protected readonly toneSolid = toneSolid;
  protected readonly when = when;
}

@Component({
  selector: "lite-event-calendar-month",
  imports: [EventChip, List],
  host: { style: "display: contents" },
  template: `
    <table [attr.aria-labelledby]="titleId()" class="w-full table-fixed border-collapse">
      <thead>
        <tr>
          @for (_ of range(7); track $index; let i = $index) {
            <th scope="col" class="h-8 text-center text-caption font-medium text-fg-muted">{{ shared().weekday(addDays(first(), i)) }}</th>
          }
        </tr>
      </thead>
      <tbody>
        @for (week of weeks(); track $index; let w = $index) {
          <tr class="border-t border-line">
            @for (item of week; track $index; let d = $index) {
              @let day = item.day;
              @let own = item.own;
              @let outside = item.outside;
              @let isToday = item.isToday;
              @let chosen = item.chosen;
              @let name = item.name;
              @let shown = item.shown;
              @let number = item.number;
              <td
                [attr.aria-current]="isToday ? 'date' : undefined"
                [class]="cn('h-14 border-l border-line p-0 align-top first:border-l-0 @min-[40rem]:h-28', outside && 'bg-surface')"
              >
                <!-- Narrow: the day is a button with dots, and its events are listed under the month. -->
                <button
                  type="button"
                  [attr.aria-pressed]="chosen"
                  [attr.aria-label]="name"
                  (click)="shared().setDate(day)"
                  [class]="
                    cn(
                      'flex h-14 w-full cursor-pointer flex-col items-center gap-1 pt-1.5 -outline-offset-2 @min-[40rem]:hidden',
                      chosen && 'bg-muted'
                    )
                  "
                >
                  <span [class]="number">{{ day.getDate() }}</span>
                  <span class="flex h-1.5 gap-0.5">
                    @for (event of own.slice(0, 3); track event.id) {
                      <span [class]="cn('size-1.5 rounded-full', toneSolid[event.tone ?? 'blue'])"></span>
                    }
                  </span>
                </button>
                <div class="hidden h-full flex-col gap-0.5 p-1 @min-[40rem]:flex">
                  @if (shared().onDaySelect) {
                    <button
                      type="button"
                      [attr.aria-label]="name"
                      (click)="shared().onDaySelect?.(dayKey(day))"
                      [class]="cn(number, 'cursor-pointer transition-colors', !isToday && 'hover:bg-muted')"
                    >
                      {{ day.getDate() }}
                    </button>
                  } @else {
                    <span [class]="number">{{ day.getDate() }}</span>
                  }
                  @for (event of own.slice(0, shown); track event.id) {
                    @if (isLong(event)) {
                      <lite-event-calendar-event-chip
                        [event]="event"
                        [shared]="shared()"
                        class="flex h-5 w-full items-center px-1.5"
                      ></lite-event-calendar-event-chip>
                    } @else {
                      <lite-event-calendar-event-chip
                        [event]="event"
                        [shared]="shared()"
                        class="flex h-5 w-full items-center gap-1 bg-transparent px-1 text-fg hover:bg-muted"
                      >
                        <span aria-hidden="true" [class]="cn('size-1.5 shrink-0 rounded-full', toneSolid[event.tone ?? 'blue'])"></span>
                        <span class="min-w-0 truncate">{{ event.title }}</span>
                        <span class="sr-only">, {{ shared().time(event.from) }}</span>
                      </lite-event-calendar-event-chip>
                    }
                  }
                  @if (own.length > shown) {
                    <span class="px-1.5 text-caption text-fg-muted">{{ fill(shared().l.more, { count: own.length - shown }) }}</span>
                  }
                </div>
              </td>
            }
          </tr>
        }
      </tbody>
    </table>
    <div class="border-t border-line @min-[40rem]:hidden">
      <lite-event-calendar-list [shared]="shared()" [days]="[shared().date]"></lite-event-calendar-list>
    </div>
  `,
})
class Month {
  readonly shared = input.required<Shared>();
  readonly titleId = input.required<string>();
  readonly weekStartsOn = input.required<0 | 1>();
  protected readonly first = computed(() =>
    startOfWeek(new Date(this.shared().date.getFullYear(), this.shared().date.getMonth(), 1), this.weekStartsOn()),
  );
  protected readonly weeks = computed(() => {
    const days = monthDays(this.shared().date);
    const count = Math.ceil((daysBetween(this.first(), days[days.length - 1]) + 1) / 7);
    return Array.from({ length: count }, (_, w) => Array.from({ length: 7 }, (_, d) => this.cellOf(addDays(this.first(), w * 7 + d))));
  });
  protected cellOf(day: Date) {
    const { all, date, now, fullDay, l } = this.shared();
    const own = all.filter((event) => isOn(event, day));
    const outside = day.getMonth() !== date.getMonth();
    const isToday = dayKey(day) === dayKey(now);
    const count = own.length === 0 ? l.none : own.length === 1 ? l.oneEvent : fill(l.events, { count: own.length });
    return {
      day,
      own,
      outside,
      isToday,
      chosen: dayKey(day) === dayKey(date),
      name: `${fullDay(day)}, ${count}`,
      shown: own.length > 3 ? 2 : 3,
      number: cn(
        "inline-flex size-6 items-center justify-center rounded-full text-caption tabular-nums",
        isToday ? "bg-primary font-semibold text-primary-fg" : outside ? "text-fg-muted" : "text-fg",
      ),
    };
  }
  protected readonly range = range;
  protected readonly addDays = addDays;
  protected readonly cn = cn;
  protected readonly toneSolid = toneSolid;
  protected readonly dayKey = dayKey;
  protected readonly isLong = isLong;
  protected readonly fill = fill;
}

@Component({
  selector: "[liteEventCalendarWeek]",
  imports: [EventChip],
  host: {
    role: "region",
    "[attr.aria-label]": "ariaLabel() ?? shared().l.week",
    "[attr.tabindex]": "tabindex() ?? 0",
    class: "relative max-h-130 overflow-auto -outline-offset-2",
  },
  template: `
    <div class="grid min-w-160 grid-cols-[3rem_repeat(7,minmax(0,1fr))]">
      <div class="sticky top-0 left-0 z-30 border-b border-line bg-bg"></div>
      @for (day of days(); track dayKey(day)) {
        <div
          [attr.data-chosen]="dayKey(day) === dayKey(shared().date) ? '' : undefined"
          class="sticky top-0 z-20 flex min-h-12 flex-col gap-1 border-b border-l border-line bg-bg p-1"
        >
          <h4 class="flex items-center justify-center gap-1.5 py-1 text-caption font-medium text-fg-muted">
            <span class="sr-only">{{ shared().fullDay(day) }}</span>
            <span aria-hidden="true">{{ shared().weekday(day) }}</span>
            <span
              aria-hidden="true"
              [class]="
                cn(
                  'inline-flex size-6 items-center justify-center rounded-full tabular-nums',
                  dayKey(day) === dayKey(shared().now) ? 'bg-primary font-semibold text-primary-fg' : 'text-fg'
                )
              "
              >{{ day.getDate() }}</span
            >
          </h4>
          @for (event of long().filter((event) => isOn(event, day)); track event.id) {
            <lite-event-calendar-event-chip
              [event]="event"
              [shared]="shared()"
              class="flex h-5 w-full items-center px-1.5"
            ></lite-event-calendar-event-chip>
          }
        </div>
      }
      <div aria-hidden="true" class="sticky left-0 z-10 bg-bg" [style]="{ height: height() + 'px' }">
        @for (_ of range(close() - open() - 1); track $index; let i = $index) {
          <span
            class="absolute right-1.5 -translate-y-1/2 text-caption-sm text-fg-muted tabular-nums"
            [style]="{ top: (i + 1) * ROW + 'px' }"
            >{{ hourLabel()(value(i)) }}</span
          >
        }
      </div>
      @for (day of days(); track dayKey(day)) {
        <div
          class="relative border-l border-line"
          [style]="{
            height: height() + 'px',
            backgroundImage: 'linear-gradient(to bottom, var(--color-line) 1px, transparent 1px)',
            backgroundSize: '100% ' + ROW + 'px',
            backgroundPosition: '0 -1px',
          }"
        >
          @for (item of lanesOf(day); track item.event.id) {
            @let event = item.event;
            @let lane = item.lane;
            @let count = item.of;
            <lite-event-calendar-event-chip
              [event]="event"
              [shared]="shared()"
              class="absolute flex flex-col overflow-hidden border border-bg px-1.5 py-0.5"
              [place]="{
                top: at(event.from) + 'px',
                height: Math.max(22, at(event.to) - at(event.from)) + 'px',
                left: (lane / count) * 100 + '%',
                width: 100 / count + '%',
              }"
            >
              <span class="truncate font-medium">{{ event.title }}</span>
              @if (at(event.to) - at(event.from) >= 40) {
                <span aria-hidden="true" class="truncate">{{ shared().time(event.from) }}</span>
              }
              <span class="sr-only">, {{ when(event, shared()) }}</span>
            </lite-event-calendar-event-chip>
          }
        </div>
      }
    </div>
  `,
})
class Week {
  readonly shared = input.required<Shared>();
  readonly week = input.required<Date>();
  readonly hours = input.required<[number, number]>();
  readonly hourLabel = input.required<(date: Date) => string>();
  protected readonly open = computed(() => this.hours()[0]);
  protected readonly close = computed(() => this.hours()[1]);
  private readonly box = hostElement<HTMLDivElement>();
  protected readonly days = computed(() => Array.from({ length: 7 }, (_, i) => addDays(this.week(), i)));
  protected readonly long = computed(() =>
    this.shared().all.filter((event) => isLong(event) && this.days().some((day) => isOn(event, day))),
  );
  protected readonly height = computed(() => (this.close() - this.open()) * ROW);
  protected at(date: Date) {
    return Math.min(this.height(), Math.max(0, (date.getHours() + date.getMinutes() / 60 - this.open()) * ROW));
  }
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly tabindex = input<string>(undefined, { alias: "tabindex" });
  protected value(i: any) {
    return new Date(2026, 0, 1, this.open() + i + 1);
  }
  protected readonly dayKey = dayKey;
  protected readonly cn = cn;
  protected readonly isOn = isOn;
  protected readonly ROW = ROW;
  protected lanesOf(day: Date) {
    return lanes(this.shared().all.filter((event) => !isLong(event) && isOn(event, day) && this.at(event.to) > this.at(event.from)));
  }
  protected readonly range = range;
  protected readonly isLong = isLong;
  protected readonly Math = Math;
  protected readonly when = when;
  constructor() {
    // On a narrow width the week scrolls: start at the chosen day.
    watchDrawn(
      () => this.week().getTime(),
      () => {
        const el = this.box;
        const day = el?.querySelector<HTMLElement>("[data-chosen]");
        if (el && day) el.scrollLeft = day.offsetLeft - 48;
      },
      true,
    );
  }
}

/** Events by month, by week with their hours, or as a list. Narrow places show the month as dots with the chosen day under it. */
@Component({
  selector: "[liteEventCalendar]",
  imports: [Button, Icon, IconButton, List, Month, ToggleGroup, ToggleGroupItem, Week],
  host: { "data-slot": "event-calendar", "[attr.aria-label]": "ariaLabel() ?? l().calendar", "[class]": "classes()" },
  template: `
    <div class="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line p-3">
      <h3 [attr.id]="id + '-title'" aria-live="polite" class="mr-auto pl-1 text-body font-semibold text-fg">{{ title() }}</h3>
      <div class="flex items-center gap-1">
        <button liteIconButton size="sm" [aria-label]="l().previous + ': ' + (view() === 'week' ? l().week : l().month)" (click)="step(-1)">
          <svg [liteIcon]="chevronLeftStrokeIcon"></svg>
        </button>
        <button liteButton size="sm" variant="secondary" (click)="date.set(now())">{{ l().today }}</button>
        <button liteIconButton size="sm" [aria-label]="l().next + ': ' + (view() === 'week' ? l().week : l().month)" (click)="step(1)">
          <svg [liteIcon]="chevronRightStrokeIcon"></svg>
        </button>
      </div>
      <div
        liteToggleGroup
        type="single"
        size="sm"
        [aria-label]="l().view"
        [value]="view()"
        (valueChange)="$event ? view.set($any($event)) : null"
      >
        @for (item of VIEWS; track item) {
          <button liteToggleGroupItem [value]="item">{{ l()[item] }}</button>
        }
      </div>
    </div>
    @if (view() === "month") {
      <lite-event-calendar-month [shared]="shared()" [titleId]="id + '-title'" [weekStartsOn]="weekStartsOn()"></lite-event-calendar-month>
    } @else if (view() === "week") {
      <div
        liteEventCalendarWeek
        [shared]="shared()"
        [week]="week()"
        [hours]="hours()"
        [hourLabel]="write({ hour: 'numeric', hour12: hour12() })"
      ></div>
    } @else {
      <lite-event-calendar-list [shared]="shared()" [days]="monthDays(date())"></lite-event-calendar-list>
    }
  `,
})
export class EventCalendar {
  protected readonly VIEWS = VIEWS;
  readonly events = input.required<CalendarEvent[]>();
  /** The day in view, as "2026-12-25". */
  readonly defaultDate = input<string>();
  readonly view = model<CalendarView>("month");
  /** Today, as "2026-12-25". Pass it when the page is rendered on a server, so both sides agree. */
  readonly today = input<string>();
  readonly onEventSelect = input<((event: CalendarEvent) => void) | undefined>();
  /** Makes the days buttons, to add an event on that day. */
  readonly onDaySelect = input<((day: string) => void) | undefined>();
  readonly weekStartsOn = input<0 | 1>(1);
  /** The hours of the week view, such as `[7, 20]`. */
  readonly hours = input<[number, number]>([7, 20]);
  readonly locale = input("en-US");
  readonly hour12 = input(true, { transform: booleanAttribute });
  readonly labels = input<Partial<Labels>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly id = uid();
  protected readonly now = linkedSignal(() => parseLocal(this.today() ?? dayKey(new Date())));
  protected readonly date = linkedSignal(() => {
    const start = this.defaultDate();
    return start ? parseLocal(start) : this.now();
  });
  protected readonly all = computed(() => this.events().map(place).sort(byStart));
  protected write(options: Intl.DateTimeFormatOptions) {
    return (day: Date) => new Intl.DateTimeFormat(this.locale(), options).format(day).replace(THIN_SPACES, " ");
  }
  protected readonly time = computed(() => this.write({ hour: "numeric", minute: "2-digit", hour12: this.hour12() }));
  protected readonly fullDay = computed(() => this.write({ weekday: "long", day: "numeric", month: "long", year: "numeric" }));
  protected readonly weekday = computed(() => this.write({ weekday: "short" }));
  protected readonly week = computed(() => startOfWeek(this.date(), this.weekStartsOn()));
  protected readonly title = computed(() =>
    this.view() === "week" ? weekTitle(this.week(), this.locale()) : this.write({ month: "long", year: "numeric" })(this.date()),
  );
  protected step(by: number) {
    if (this.view() === "week") {
      this.date.set(addDays(this.date(), by * 7));
      return;
    }
    // The 31st of a month before one with 30 days stays in the next month.
    const last = new Date(this.date().getFullYear(), this.date().getMonth() + by + 1, 0).getDate();
    this.date.set(new Date(this.date().getFullYear(), this.date().getMonth() + by, Math.min(this.date().getDate(), last)));
  }
  protected readonly shared = computed<Shared>(() => ({
    all: this.all(),
    date: this.date(),
    now: this.now(),
    setDate: (next) => this.date.set(next),
    time: this.time(),
    fullDay: this.fullDay(),
    weekday: this.weekday(),
    onEventSelect: this.onEventSelect(),
    onDaySelect: this.onDaySelect(),
    l: this.l(),
  }));
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("@container w-full overflow-hidden rounded-lg border border-line bg-bg text-left", this.userClass()),
  );
  protected readonly chevronLeftStrokeIcon = chevronLeftStrokeIcon;
  protected readonly chevronRightStrokeIcon = chevronRightStrokeIcon;
  protected readonly monthDays = monthDays;
}
