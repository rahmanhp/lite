/** @jsxImportSource preact */
import { chevronDownStrokeIcon, chevronLeftStrokeIcon, chevronRightStrokeIcon } from "@liteds/icons";
import { useLayoutEffect, useRef, useState } from "preact/compat";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";
import type { ComponentProps } from "@/lib/props";
import {
  addMonths,
  addToRange,
  type DateRange,
  type DayMatcher,
  isoOf,
  isSame,
  isSameMonth,
  LABELS,
  matches,
  moveTo,
  startOfDay,
  startOfMonth,
  STYLES,
  weeksOf,
} from "./calendar";

const ChevronDownStrokeIcon = createIcon(chevronDownStrokeIcon);
const ChevronLeftStrokeIcon = createIcon(chevronLeftStrokeIcon);
const ChevronRightStrokeIcon = createIcon(chevronRightStrokeIcon);

type Common = Omit<ComponentProps<"div">, "children" | "onSelect" | "ref"> & {
  /** The month shown first. The chosen day decides when it is left out. */
  defaultMonth?: Date;
  /** `dropdown` picks the month and the year from a list, for birthdays and the like. */
  captionLayout?: "label" | "dropdown";
  /** The first and the last month people can go to. */
  startMonth?: Date;
  endMonth?: Date;
  showOutsideDays?: boolean;
  /** A choice can be changed but not cleared. */
  required?: boolean;
  /** Days people can't choose, such as `[{ before: today }, { dayOfWeek: [0, 6] }]`. */
  disabled?: DayMatcher | DayMatcher[];
  today?: Date;
  /** 0 is Sunday, 1 is Monday. */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** Language of the months and days. */
  locale?: string;
  labels?: Partial<typeof LABELS>;
};
export type CalendarProps = Common &
  (
    | { mode?: "single"; selected?: Date; defaultSelected?: Date; onSelect?: (value: Date | undefined) => void }
    | { mode: "range"; selected?: DateRange; defaultSelected?: DateRange; onSelect?: (value: DateRange | undefined) => void }
  );

/**
 * Figma `Web / Date Picker` calendar: 36px days, `primary` for the chosen day and range ends, `primary-subtle`
 * between them, muted days outside the month. `captionLayout="dropdown"` is the `Caption=Dropdown` variant: month and
 * year dropdowns (native selects under a ghost label, so keyboard and screen readers get the platform picker).
 */
export function Calendar({
  mode = "single",
  selected,
  defaultSelected,
  onSelect,
  defaultMonth,
  captionLayout = "label",
  startMonth,
  endMonth,
  showOutsideDays = true,
  required = false,
  disabled,
  today,
  weekStartsOn = 0,
  locale = "en-US",
  labels,
  className,
  ...props
}: CalendarProps) {
  const l = { ...LABELS, ...labels };
  const root = useRef<HTMLDivElement>(null);
  const [inner, setInner] = useState<Date | DateRange | undefined>(defaultSelected);
  const value = selected ?? inner;
  // A choice that the page clears is cleared here too.
  const had = useRef(selected);
  if (had.current !== undefined && selected === undefined && inner !== undefined) setInner(undefined);
  had.current = selected;
  const chosen = value instanceof Date ? { from: value, to: value } : { from: value?.from, to: value?.to ?? value?.from };
  const now = startOfDay(today ?? new Date());

  const dropdown = captionLayout === "dropdown";
  const first = startMonth ? startOfMonth(startMonth) : dropdown ? new Date(now.getFullYear() - 100, 0) : undefined;
  const last = endMonth ? startOfMonth(endMonth) : dropdown ? new Date(now.getFullYear(), 11) : undefined;
  const [month, setMonth] = useState(() => startOfMonth(defaultMonth ?? chosen.from ?? now));
  const canGo = (to: Date) => !(first && to < first) && !(last && to > last);
  const go = (to: Date) => setMonth(first && to < first ? first : last && to > last ? last : startOfMonth(to));

  const format = (options: Intl.DateTimeFormatOptions, date: Date) => new Intl.DateTimeFormat(locale, options).format(date);
  const nameOfMonth = (date: Date) => format({ month: "long" }, date);
  const title = format({ month: "long", year: "numeric" }, month);

  const cells = weeksOf(month, weekStartsOn).map((week) =>
    week.map((day) => {
      const outside = !isSameMonth(day, month);
      const isSelected = chosen.from !== undefined && chosen.to !== undefined && day >= startOfDay(chosen.from) && day <= startOfDay(chosen.to);
      const start = mode === "range" && isSame(day, chosen.from);
      const end = mode === "range" && isSame(day, chosen.to);
      return {
        day,
        iso: isoOf(day),
        outside,
        selected: isSelected,
        start,
        end,
        middle: mode === "range" && isSelected && !start && !end,
        today: isSame(day, now),
        off: matches(day, disabled),
        hidden: outside && !showOutsideDays,
      };
    }),
  );

  // One day takes the Tab key: the one the keys went to, else the chosen one, today, or the first that can be chosen.
  const [wanted, setWanted] = useState<string>();
  const usable = cells.flat().filter((cell) => !cell.off && !cell.hidden);
  const inside = usable.filter((cell) => !cell.outside);
  const stop = (usable.find((cell) => cell.iso === wanted) ?? inside.find((cell) => cell.selected) ?? inside.find((cell) => cell.today) ?? inside[0])?.iso;

  const pick = (day: Date) => {
    setWanted(isoOf(day));
    let next: Date | DateRange | undefined;
    if (mode === "range") next = addToRange(day, value as DateRange | undefined, required);
    else next = !required && isSame(day, value as Date | undefined) ? undefined : day;
    if (selected === undefined) setInner(next);
    (onSelect as ((value: Date | DateRange | undefined) => void) | undefined)?.(next);
  };
  const focus = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (!focus.current) return;
    root.current?.querySelector<HTMLElement>(`[data-day="${focus.current}"] button`)?.focus();
    focus.current = null;
  });
  const onKeyDown = (event: KeyboardEvent, day: Date) => {
    const rtl = getComputedStyle(event.currentTarget as Element).direction === "rtl";
    let next = moveTo(event.key, event.shiftKey, day, weekStartsOn, rtl);
    if (!next) return;
    event.preventDefault();
    event.stopPropagation();
    // Days that are off are passed over, for at most a year.
    const by = next < day ? -1 : 1;
    for (let i = 0; i < 366 && matches(next, disabled); i += 1) next = new Date(next.getFullYear(), next.getMonth(), next.getDate() + by);
    if (matches(next, disabled) || !canGo(startOfMonth(next))) return;
    focus.current = isoOf(next);
    setWanted(focus.current);
    if (!isSameMonth(next, month)) go(next);
  };

  const arrow = (by: -1 | 1) => {
    const to = addMonths(month, by);
    const Icon = by < 0 ? ChevronLeftStrokeIcon : ChevronRightStrokeIcon;
    return (
      <button
        type="button"
        aria-label={by < 0 ? l.previous : l.next}
        aria-disabled={!canGo(to) || undefined}
        tabIndex={canGo(to) ? undefined : -1}
        className={STYLES.arrow}
        onClick={() => canGo(to) && go(to)}
      >
        <Icon aria-hidden="true" className="size-4" />
      </button>
    );
  };
  const years = Array.from({ length: (last ?? month).getFullYear() - (first ?? month).getFullYear() + 1 }, (_, i) => (first ?? month).getFullYear() + i);

  return (
    <div ref={root} data-slot="calendar" data-mode={mode} lang={locale} className={cn("w-fit text-small text-fg", className)} {...props}>
      <div className={STYLES.root}>
        <nav aria-label={l.nav} className="absolute inset-x-0 top-0 flex h-9 items-center justify-between">
          {arrow(-1)}
          {arrow(1)}
        </nav>
        <div className="flex flex-col gap-0.5">
          <div className="flex h-9 items-center justify-center">
            {dropdown ? (
              <div className="relative z-10 flex items-center gap-1">
                <span className={STYLES.dropdown}>
                  <select
                    className={STYLES.select}
                    aria-label={l.month}
                    value={month.getMonth()}
                    onChange={(event) => go(new Date(month.getFullYear(), Number(event.currentTarget.value)))}
                  >
                    {Array.from({ length: 12 }, (_, i) => new Date(month.getFullYear(), i)).map((date) => (
                      <option key={date.getMonth()} value={date.getMonth()} disabled={!canGo(date)}>
                        {nameOfMonth(date)}
                      </option>
                    ))}
                  </select>
                  <span className={STYLES.caption} aria-hidden="true">
                    {nameOfMonth(month)}
                    <ChevronDownStrokeIcon aria-hidden="true" className="size-3 text-fg-muted" />
                  </span>
                </span>
                <span className={STYLES.dropdown}>
                  <select
                    className={STYLES.select}
                    aria-label={l.year}
                    value={month.getFullYear()}
                    onChange={(event) => go(new Date(Number(event.currentTarget.value), month.getMonth()))}
                  >
                    {years.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                  <span className={STYLES.caption} aria-hidden="true">
                    {month.getFullYear()}
                    <ChevronDownStrokeIcon aria-hidden="true" className="size-3 text-fg-muted" />
                  </span>
                </span>
                <span role="status" className="sr-only">
                  {title}
                </span>
              </div>
            ) : (
              <span role="status" className={STYLES.caption}>
                {title}
              </span>
            )}
          </div>
          <table role="grid" aria-multiselectable={mode === "range" || undefined} aria-label={title} className="border-collapse">
            <thead aria-hidden="true">
              <tr className="flex">
                {cells[0].map(({ day }) => (
                  <th
                    key={day.getDay()}
                    scope="col"
                    aria-label={format({ weekday: "long" }, day)}
                    className="flex size-9 items-center justify-center text-caption font-regular text-fg-muted"
                  >
                    {format({ weekday: "short" }, day).slice(0, 2)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cells.map((week) => (
                <tr key={week[0].iso} className="flex">
                  {week.map((cell) => (
                    <td
                      key={cell.iso}
                      role="gridcell"
                      aria-selected={cell.selected || undefined}
                      data-day={cell.iso}
                      data-selected={cell.selected || undefined}
                      data-outside={cell.outside || undefined}
                      data-today={cell.today || undefined}
                      className={[
                        STYLES.day,
                        cell.outside && STYLES.outside,
                        cell.off && STYLES.off,
                        cell.today && STYLES.today,
                        cell.selected && STYLES.selected,
                        cell.start && STYLES.start,
                        cell.end && STYLES.end,
                        cell.middle && STYLES.middle,
                        cell.hidden && "invisible",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                    >
                      {!cell.hidden && (
                        <button
                          type="button"
                          tabIndex={cell.iso === stop ? 0 : -1}
                          disabled={cell.off}
                          // The visible day number comes first, so the name matches what is shown (WCAG 2.5.3).
                          aria-label={`${cell.day.getDate()} ${nameOfMonth(cell.day)} ${cell.day.getFullYear()}, ${format({ weekday: "long" }, cell.day)}${cell.today ? `, ${l.today}` : ""}${cell.selected ? `, ${l.selected}` : ""}`}
                          className={STYLES.button}
                          onClick={() => pick(cell.day)}
                          onKeyDown={(event) => onKeyDown(event, cell.day)}
                        >
                          {cell.day.getDate()}
                        </button>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
