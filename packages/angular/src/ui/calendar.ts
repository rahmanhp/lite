import { booleanAttribute, Component, computed, input, linkedSignal, model, signal } from "@angular/core";
import { chevronDownStrokeIcon, chevronLeftStrokeIcon, chevronRightStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { hostElement, tick, watch } from "@/lib/reactive";
import { iconButtonVariants } from "./icon-button";

/** The dates of a calendar, without a library: weeks of a month, a range that grows by clicks, keys and what is off. */
export type DateRange = { from: Date | undefined; to?: Date };

/** Days people can't choose: a day, a list, a test, everything before or after a day, or days of the week (0 is Sunday). */
export type DayMatcher = Date | ((day: Date) => boolean) | { before?: Date; after?: Date } | { dayOfWeek: number[] };

const LABELS = {
  nav: "Navigation bar",
  previous: "Go to the Previous Month",
  next: "Go to the Next Month",
  month: "Choose the Month",
  year: "Choose the Year",
  today: "today",
  selected: "selected",
};

const NAV = iconButtonVariants({ variant: "ghost", size: "sm" });

const STYLES = {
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

const startOfDay = (day: Date) => new Date(day.getFullYear(), day.getMonth(), day.getDate());

const startOfMonth = (day: Date) => new Date(day.getFullYear(), day.getMonth(), 1);

const addDays = (day: Date, by: number) => new Date(day.getFullYear(), day.getMonth(), day.getDate() + by);

/** The same day in another month, or its last day when that month is shorter. */
const addMonths = (day: Date, by: number) => {
  const last = new Date(day.getFullYear(), day.getMonth() + by + 1, 0).getDate();
  return new Date(day.getFullYear(), day.getMonth() + by, Math.min(day.getDate(), last));
};

const isSame = (a: Date | undefined, b: Date | undefined) =>
  a !== undefined && b !== undefined && startOfDay(a).getTime() === startOfDay(b).getTime();

const isSameMonth = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();

const isoOf = (day: Date) =>
  `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;

/** The weeks of a month, with the days of its neighbors that fill the first and the last one. */
function weeksOf(month: Date, firstDay: number) {
  const first = startOfMonth(month);
  const start = addDays(first, -((first.getDay() - firstDay + 7) % 7));
  const count = Math.ceil((Math.round((startOfMonth(addMonths(first, 1)).getTime() - start.getTime()) / 36e5) / 24 - 0.5) / 7);
  return Array.from({ length: count }, (_, week) => Array.from({ length: 7 }, (_, day) => addDays(start, week * 7 + day)));
}

function matches(day: Date, matcher: DayMatcher | DayMatcher[] | undefined): boolean {
  if (!matcher) return false;
  if (Array.isArray(matcher)) return matcher.some((one) => matches(day, one));
  if (typeof matcher === "function") return matcher(day);
  if (matcher instanceof Date) return isSame(day, matcher);
  if ("dayOfWeek" in matcher) return matcher.dayOfWeek.includes(day.getDay());
  return Boolean((matcher.before && day < startOfDay(matcher.before)) || (matcher.after && day > startOfDay(matcher.after)));
}

/** The range after a click: it starts on one day, grows to the next click, and a click on both its ends clears it. */
function addToRange(day: Date, range: DateRange | undefined, required = false): DateRange | undefined {
  const { from, to } = range ?? {};
  if (!from) return { from: day, to: day };
  if (!to) return day < from ? { from: day, to: from } : { from, to: day };
  if (isSame(from, day) && isSame(to, day)) return required ? { from, to } : undefined;
  if (isSame(from, day) || isSame(to, day)) return { from: day, to: day };
  return day < from ? { from: day, to } : { from, to: day };
}

/** Where a key moves the focus to, or `undefined` for a key that does nothing here. */
function moveTo(key: string, shift: boolean, day: Date, firstDay: number, rtl: boolean): Date | undefined {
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
    default:
      return undefined;
  }
}

type Value<Mode> = Mode extends "range" ? DateRange : Date;

type Cell = { day: Date; iso: string; today: boolean; selected: boolean };

/**
 * Figma `Web / Date Picker` calendar: 36px days, `primary` for the chosen day and range ends, `primary-subtle`
 * between them, muted days outside the month. `captionLayout="dropdown"` is the `Caption=Dropdown` variant: month and
 * year dropdowns (native selects under a ghost label, so keyboard and screen readers get the platform picker).
 */
@Component({
  selector: "[liteCalendar]",
  imports: [Icon],
  host: { "data-slot": "calendar", "[attr.data-mode]": "mode()", "[attr.lang]": "locale()", "[class]": "classes()" },
  template: `
    <div [class]="STYLES.root">
      <nav [attr.aria-label]="l().nav" class="absolute inset-x-0 top-0 flex h-9 items-center justify-between">
        <button
          type="button"
          [attr.aria-label]="l().previous"
          [attr.aria-disabled]="!canGo(addMonths(month(), -1)) || undefined"
          [attr.tabindex]="canGo(addMonths(month(), -1)) ? undefined : -1"
          [class]="STYLES.arrow"
          (click)="canGo(addMonths(month(), -1)) ? go(addMonths(month(), -1)) : null"
        >
          <svg [liteIcon]="chevronLeftStrokeIcon" class="size-4"></svg>
        </button>
        <button
          type="button"
          [attr.aria-label]="l().next"
          [attr.aria-disabled]="!canGo(addMonths(month(), 1)) || undefined"
          [attr.tabindex]="canGo(addMonths(month(), 1)) ? undefined : -1"
          [class]="STYLES.arrow"
          (click)="canGo(addMonths(month(), 1)) ? go(addMonths(month(), 1)) : null"
        >
          <svg [liteIcon]="chevronRightStrokeIcon" class="size-4"></svg>
        </button>
      </nav>
      <div class="flex flex-col gap-0.5">
        <div class="flex h-9 items-center justify-center">
          @if (captionLayout() === "dropdown") {
            <div class="relative z-10 flex items-center gap-1">
              <span [class]="STYLES.dropdown">
                <select [class]="STYLES.select" [attr.aria-label]="l().month" (change)="onSelect($event, 'month')">
                  @for (one of months(); track one.value) {
                    <option [attr.value]="one.value" [selected]="one.value === month().getMonth()" [attr.disabled]="one.off ? '' : null">
                      {{ one.name }}
                    </option>
                  }
                </select>
                <span [class]="STYLES.caption" aria-hidden="true"
                  >{{ text().month.format(month()) }}<svg [liteIcon]="chevronDownStrokeIcon" class="size-3 text-fg-muted"></svg>
                </span>
              </span>
              <span [class]="STYLES.dropdown">
                <select [class]="STYLES.select" [attr.aria-label]="l().year" (change)="onSelect($event, 'year')">
                  @for (year of years(); track year) {
                    <option [attr.value]="year" [selected]="year === month().getFullYear()">{{ year }}</option>
                  }
                </select>
                <span [class]="STYLES.caption" aria-hidden="true"
                  >{{ month().getFullYear() }}<svg [liteIcon]="chevronDownStrokeIcon" class="size-3 text-fg-muted"></svg>
                </span>
              </span>
              <span role="status" class="sr-only">{{ title() }}</span>
            </div>
          } @else {
            <span role="status" [class]="STYLES.caption">{{ title() }}</span>
          }
        </div>
        <table
          role="grid"
          [attr.aria-multiselectable]="mode() === 'range' || undefined"
          [attr.aria-label]="title()"
          class="border-collapse"
        >
          <thead aria-hidden="true">
            <tr class="flex">
              @for (day of weeks()[0]; track day.getDay()) {
                <th
                  scope="col"
                  [attr.aria-label]="text().weekday.format(day)"
                  class="flex size-9 items-center justify-center text-caption font-regular text-fg-muted"
                >
                  {{ text().short.format(day).slice(0, 2) }}
                </th>
              }
            </tr>
          </thead>
          <tbody>
            @for (week of cells(); track week[0].iso) {
              <tr class="flex">
                @for (cell of week; track cell.iso) {
                  <td
                    role="gridcell"
                    [attr.aria-selected]="cell.selected || undefined"
                    [attr.data-day]="cell.iso"
                    [attr.data-selected]="cell.selected || undefined"
                    [attr.data-outside]="cell.outside || undefined"
                    [attr.data-today]="cell.today || undefined"
                    [class]="
                      cn(
                        STYLES.day,
                        cell.outside && STYLES.outside,
                        cell.off && STYLES.off,
                        cell.today && STYLES.today,
                        cell.selected && STYLES.selected,
                        cell.start && STYLES.start,
                        cell.end && STYLES.end,
                        cell.middle && STYLES.middle,
                        cell.hidden && 'invisible'
                      )
                    "
                  >
                    @if (!cell.hidden) {
                      <button
                        type="button"
                        [attr.tabindex]="cell.iso === target() ? 0 : -1"
                        [attr.disabled]="cell.off ? '' : null"
                        [attr.aria-label]="nameOf(cell)"
                        [class]="STYLES.button"
                        (click)="pick(cell.day)"
                        (keydown)="onKeyDown($event, cell.day)"
                      >
                        {{ cell.day.getDate() }}
                      </button>
                    }
                  </td>
                }
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class Calendar<Mode extends "single" | "range" = "single"> {
  /** One day, or two days and all between them. */
  readonly mode = input<Mode>("single" as Mode);
  readonly value = model<Value<Mode> | undefined>(undefined);
  /** Keeps a choice: pressing the chosen day again does not clear it. */
  readonly required = input(false, { transform: booleanAttribute });
  /** The month it opens on. The chosen day's month, or this one, by default. */
  readonly defaultMonth = input<Date>();
  /** The first and the last month people can go to. */
  readonly startMonth = input<Date>();
  readonly endMonth = input<Date>();
  /** The name of the month, or dropdowns for the month and the year. */
  readonly captionLayout = input<"label" | "dropdown">("label");
  readonly showOutsideDays = input(true, { transform: booleanAttribute });
  /** Days people can't choose, such as `[{ before: today }, { dayOfWeek: [0, 6] }]`. */
  readonly disabled = input<DayMatcher | DayMatcher[] | undefined>(undefined);
  readonly today = input<Date>();
  /** 0 is Sunday, 1 is Monday. */
  readonly weekStartsOn = input<0 | 1 | 2 | 3 | 4 | 5 | 6>(0);
  /** Language of the months and days. */
  readonly locale = input("en-US");
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly inner = linkedSignal<Date | DateRange | undefined>(() => this.value());
  protected readonly chosen = computed<DateRange>(() => {
    const value = this.inner();
    return value instanceof Date ? { from: value, to: value } : { from: value?.from, to: value?.to ?? value?.from };
  });
  protected readonly now = computed(() => startOfDay(this.today() ?? new Date()));
  protected readonly month = linkedSignal(() => startOfMonth(this.defaultMonth() ?? this.chosen().from ?? this.now()));
  protected readonly range = computed(() => {
    const startMonth = this.startMonth();
    const endMonth = this.endMonth();
    const year = this.now().getFullYear();
    const dropdown = this.captionLayout() === "dropdown";
    return {
      first: startMonth ? startOfMonth(startMonth) : dropdown ? new Date(year - 100, 0) : undefined,
      last: endMonth ? startOfMonth(endMonth) : dropdown ? new Date(year, 11) : undefined,
    };
  });
  protected canGo(to: Date) {
    const { first, last } = this.range();
    return !(first && to < first) && !(last && to > last);
  }
  protected go(to: Date) {
    const { first, last } = this.range();
    this.month.set(first && to < first ? first : last && to > last ? last : startOfMonth(to));
  }
  protected readonly text = computed(() => ({
    month: new Intl.DateTimeFormat(this.locale(), { month: "long" }),
    title: new Intl.DateTimeFormat(this.locale(), { month: "long", year: "numeric" }),
    short: new Intl.DateTimeFormat(this.locale(), { weekday: "short" }),
    weekday: new Intl.DateTimeFormat(this.locale(), { weekday: "long" }),
  }));
  protected readonly title = computed(() => this.text().title.format(this.month()));
  protected readonly weeks = computed(() => weeksOf(this.month(), this.weekStartsOn()));
  protected readonly months = computed(() =>
    Array.from({ length: 12 }, (_, i) => new Date(this.month().getFullYear(), i)).map((date) => ({
      value: date.getMonth(),
      name: this.text().month.format(date),
      off: !this.canGo(date),
    })),
  );
  protected readonly years = computed(() => {
    const first = (this.range().first ?? this.month()).getFullYear();
    const last = (this.range().last ?? this.month()).getFullYear();
    return Array.from({ length: last - first + 1 }, (_, i) => first + i);
  });
  /** What a day is, for its look and its name. */
  protected look(day: Date) {
    const { from, to } = this.chosen();
    const outside = !isSameMonth(day, this.month());
    const selected = from !== undefined && to !== undefined && day >= startOfDay(from) && day <= startOfDay(to);
    const start = this.mode() === "range" && isSame(day, from);
    const end = this.mode() === "range" && isSame(day, to);
    return {
      outside,
      selected,
      start,
      end,
      middle: this.mode() === "range" && selected && !start && !end,
      today: isSame(day, this.now()),
      off: matches(day, this.disabled()),
      hidden: outside && !this.showOutsideDays(),
    };
  }
  protected readonly cells = computed(() => this.weeks().map((week) => week.map((day) => ({ day, iso: isoOf(day), ...this.look(day) }))));
  /** The visible day number comes first, so the name matches what is shown (WCAG 2.5.3). */
  protected nameOf({ day, today, selected }: Cell) {
    return `${day.getDate()} ${this.text().month.format(day)} ${day.getFullYear()}, ${this.text().weekday.format(day)}${today ? `, ${this.l().today}` : ""}${selected ? `, ${this.l().selected}` : ""}`;
  }
  // One day takes the Tab key: the one the keys went to, else the chosen one, today, or the first that can be chosen.
  protected readonly wanted = signal<string | undefined>(undefined);
  protected readonly target = computed(() => {
    const open = this.cells()
      .flat()
      .filter((cell) => !cell.off && !cell.hidden);
    const inside = open.filter((cell) => !cell.outside);
    return (
      open.find((cell) => cell.iso === this.wanted()) ??
      inside.find((cell) => cell.selected) ??
      inside.find((cell) => cell.today) ??
      inside[0]
    )?.iso;
  });
  protected pick(day: Date) {
    this.wanted.set(isoOf(day));
    let next: Date | DateRange | undefined;
    if (this.mode() === "range") next = addToRange(day, this.inner() as DateRange | undefined, this.required());
    else next = !this.required() && isSame(day, this.inner() as Date | undefined) ? undefined : day;
    if (this.value() === undefined) this.inner.set(next);
    this.value.set(next as Value<Mode> | undefined);
  }
  private readonly root = hostElement<HTMLDivElement>();
  protected onKeyDown(event: KeyboardEvent, day: Date) {
    const disabled = this.disabled();
    const rtl = getComputedStyle(event.currentTarget as Element).direction === "rtl";
    let next = moveTo(event.key, event.shiftKey, day, this.weekStartsOn(), rtl);
    if (!next) return;
    event.preventDefault();
    event.stopPropagation();
    // Days that are off are passed over, for at most a year.
    const by = next < day ? -1 : 1;
    for (let i = 0; i < 366 && matches(next, disabled); i += 1) next = new Date(next.getFullYear(), next.getMonth(), next.getDate() + by);
    if (matches(next, disabled) || !this.canGo(startOfMonth(next))) return;
    this.wanted.set(isoOf(next));
    if (!isSameMonth(next, this.month())) this.go(next);
    void tick().then(() => this.root?.querySelector<HTMLElement>(`[data-day="${this.wanted()}"] button`)?.focus());
  }
  protected onSelect(event: Event, part: "month" | "year") {
    const value = Number((event.target as HTMLSelectElement).value);
    this.go(part === "month" ? new Date(this.month().getFullYear(), value) : new Date(value, this.month().getMonth()));
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("w-fit text-small text-fg", this.userClass()));
  protected readonly cn = cn;
  protected readonly STYLES = STYLES;
  protected readonly addMonths = addMonths;
  protected readonly chevronLeftStrokeIcon = chevronLeftStrokeIcon;
  protected readonly chevronRightStrokeIcon = chevronRightStrokeIcon;
  protected readonly chevronDownStrokeIcon = chevronDownStrokeIcon;
  constructor() {
    watch(
      () => this.value(),
      (next) => this.inner.set(next),
    );
  }
}
