<script lang="ts" generics="Mode extends CalendarMode = 'single'">
  import { ChevronDownStrokeIcon, ChevronLeftStrokeIcon, ChevronRightStrokeIcon } from "@liteds/icons-svelte";
  import { tick, untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import {
    addMonths,
    addToRange,
    type CalendarMode,
    type CalendarProps,
    type DateRange,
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

  /**
   * Figma `Web / Date Picker` calendar: 36px days, `primary` for the chosen day and range ends, `primary-subtle`
   * between them, muted days outside the month. `captionLayout="dropdown"` is the `Caption=Dropdown` variant: month and
   * year dropdowns (native selects under a ghost label, so keyboard and screen readers get the platform picker).
   */
  let {
    ref = $bindable(null),
    mode,
    defaultValue,
    value = $bindable(),
    onValueChange,
    required = false,
    defaultMonth,
    startMonth,
    endMonth,
    captionLayout = "label",
    showOutsideDays = true,
    disabled,
    today,
    weekStartsOn = 0,
    locale = "en-US",
    labels,
    class: className,
    ...rest
  }: WithRef<CalendarProps<Mode>, "div"> = $props();
  // Not the fallback of `$bindable`: that one throws when an empty value is bound.
  untrack(() => {
    if (value === undefined && defaultValue !== undefined) value = defaultValue;
  });

  const l = $derived({ ...LABELS, ...labels });
  const chosen = $derived.by((): DateRange => {
    const now = value as Date | DateRange | undefined;
    return now instanceof Date ? { from: now, to: now } : { from: now?.from, to: now?.to ?? now?.from };
  });
  const now = $derived(startOfDay(today ?? new Date()));

  let month = $state.raw(untrack(() => startOfMonth(defaultMonth ?? chosen.from ?? now)));
  const range = $derived.by(() => {
    const year = now.getFullYear();
    const dropdown = captionLayout === "dropdown";
    return {
      first: startMonth ? startOfMonth(startMonth) : dropdown ? new Date(year - 100, 0) : undefined,
      last: endMonth ? startOfMonth(endMonth) : dropdown ? new Date(year, 11) : undefined,
    };
  });
  const canGo = (to: Date) => !(range.first && to < range.first) && !(range.last && to > range.last);
  const go = (to: Date) => {
    const { first, last } = range;
    month = first && to < first ? first : last && to > last ? last : startOfMonth(to);
  };

  const text = $derived({
    month: new Intl.DateTimeFormat(locale, { month: "long" }),
    title: new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }),
    short: new Intl.DateTimeFormat(locale, { weekday: "short" }),
    weekday: new Intl.DateTimeFormat(locale, { weekday: "long" }),
  });
  const title = $derived(text.title.format(month));
  const weeks = $derived(weeksOf(month, weekStartsOn));
  const months = $derived(
    Array.from({ length: 12 }, (_, i) => new Date(month.getFullYear(), i)).map((date) => ({
      value: date.getMonth(),
      name: text.month.format(date),
      off: !canGo(date),
    })),
  );
  const years = $derived.by(() => {
    const first = (range.first ?? month).getFullYear();
    const last = (range.last ?? month).getFullYear();
    return Array.from({ length: last - first + 1 }, (_, i) => first + i);
  });

  /** What a day is, for its look and its name. */
  const look = (day: Date) => {
    const { from, to } = chosen;
    const outside = !isSameMonth(day, month);
    const selected = from !== undefined && to !== undefined && day >= startOfDay(from) && day <= startOfDay(to);
    const start = mode === "range" && isSame(day, from);
    const end = mode === "range" && isSame(day, to);
    return {
      outside,
      selected,
      start,
      end,
      middle: mode === "range" && selected && !start && !end,
      today: isSame(day, now),
      off: matches(day, disabled),
      hidden: outside && !showOutsideDays,
    };
  };
  const cells = $derived(weeks.map((week) => week.map((day) => ({ day, iso: isoOf(day), ...look(day) }))));
  type Cell = (typeof cells)[number][number];
  /** The visible day number comes first, so the name matches what is shown (WCAG 2.5.3). */
  const nameOf = ({ day, today, selected }: Cell) =>
    `${day.getDate()} ${text.month.format(day)} ${day.getFullYear()}, ${text.weekday.format(day)}${today ? `, ${l.today}` : ""}${selected ? `, ${l.selected}` : ""}`;

  // One day takes the Tab key: the one the keys went to, else the chosen one, today, or the first that can be chosen.
  let wanted = $state<string>();
  const target = $derived.by(() => {
    const open = cells.flat().filter((cell) => !cell.off && !cell.hidden);
    const inside = open.filter((cell) => !cell.outside);
    return (
      open.find((cell) => cell.iso === wanted) ??
      inside.find((cell) => cell.selected) ??
      inside.find((cell) => cell.today) ??
      inside[0]
    )?.iso;
  });

  const pick = (day: Date) => {
    wanted = isoOf(day);
    let next: Date | DateRange | undefined;
    if (mode === "range") next = addToRange(day, value as DateRange | undefined, required);
    else next = !required && isSame(day, value as Date | undefined) ? undefined : day;
    value = next as typeof value;
    onValueChange?.(value);
  };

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
    wanted = isoOf(next);
    if (!isSameMonth(next, month)) go(next);
    void tick().then(() => ref?.querySelector<HTMLElement>(`[data-day="${wanted}"] button`)?.focus());
  };
  const onSelect = (event: Event & { currentTarget: HTMLSelectElement }, part: "month" | "year") => {
    const value = Number(event.currentTarget.value);
    go(part === "month" ? new Date(month.getFullYear(), value) : new Date(value, month.getMonth()));
  };
</script>

{#snippet arrow(name: string, by: -1 | 1)}
  {@const to = addMonths(month, by)}
  <button
    type="button"
    aria-label={name}
    aria-disabled={!canGo(to) || undefined}
    tabindex={canGo(to) ? undefined : -1}
    class={STYLES.arrow}
    onclick={() => canGo(to) && go(to)}
  >
    {#if by < 0}
      <ChevronLeftStrokeIcon aria-hidden="true" class="size-4" />
    {:else}
      <ChevronRightStrokeIcon aria-hidden="true" class="size-4" />
    {/if}
  </button>
{/snippet}

<div
  bind:this={ref}
  data-slot="calendar"
  data-mode={mode ?? "single"}
  lang={locale}
  class={cn("w-fit text-small text-fg", className)}
  {...rest}
>
  <div class={STYLES.root}>
    <nav aria-label={l.nav} class="absolute inset-x-0 top-0 flex h-9 items-center justify-between">
      {@render arrow(l.previous, -1)}
      {@render arrow(l.next, 1)}
    </nav>
    <div class="flex flex-col gap-0.5">
      <div class="flex h-9 items-center justify-center">
        {#if captionLayout === "dropdown"}
          <div class="relative z-10 flex items-center gap-1">
            <span class={STYLES.dropdown}>
              <select class={STYLES.select} aria-label={l.month} value={month.getMonth()} onchange={(event) => onSelect(event, "month")}>
                {#each months as one (one.value)}
                  <option value={one.value} disabled={one.off}>{one.name}</option>
                {/each}
              </select>
              <span class={STYLES.caption} aria-hidden="true">
                {text.month.format(month)}<ChevronDownStrokeIcon aria-hidden="true" class="size-3 text-fg-muted" />
              </span>
            </span>
            <span class={STYLES.dropdown}>
              <select class={STYLES.select} aria-label={l.year} value={month.getFullYear()} onchange={(event) => onSelect(event, "year")}>
                {#each years as year (year)}
                  <option value={year}>{year}</option>
                {/each}
              </select>
              <span class={STYLES.caption} aria-hidden="true">
                {month.getFullYear()}<ChevronDownStrokeIcon aria-hidden="true" class="size-3 text-fg-muted" />
              </span>
            </span>
            <span role="status" class="sr-only">{title}</span>
          </div>
        {:else}
          <span role="status" class={STYLES.caption}>{title}</span>
        {/if}
      </div>
      <table role="grid" aria-multiselectable={mode === "range" || undefined} aria-label={title} class="border-collapse">
        <thead aria-hidden="true">
          <tr class="flex">
            {#each weeks[0] as day (day.getDay())}
              <th
                scope="col"
                aria-label={text.weekday.format(day)}
                class="flex size-9 items-center justify-center text-caption font-regular text-fg-muted"
              >
                {text.short.format(day).slice(0, 2)}
              </th>
            {/each}
          </tr>
        </thead>
        <tbody>
          {#each cells as week (week[0].iso)}
            <tr class="flex">
              {#each week as cell (cell.iso)}
                <td
                  role="gridcell"
                  aria-selected={cell.selected || undefined}
                  data-day={cell.iso}
                  data-selected={cell.selected || undefined}
                  data-outside={cell.outside || undefined}
                  data-today={cell.today || undefined}
                  class={[
                    STYLES.day,
                    cell.outside && STYLES.outside,
                    cell.off && STYLES.off,
                    cell.today && STYLES.today,
                    cell.selected && STYLES.selected,
                    cell.start && STYLES.start,
                    cell.end && STYLES.end,
                    cell.middle && STYLES.middle,
                    cell.hidden && "invisible",
                  ]}
                >
                  {#if !cell.hidden}
                    <button
                      type="button"
                      tabindex={cell.iso === target ? 0 : -1}
                      disabled={cell.off}
                      aria-label={nameOf(cell)}
                      class={STYLES.button}
                      onclick={() => pick(cell.day)}
                      onkeydown={(event) => onKeyDown(event, cell.day)}
                    >
                      {cell.day.getDate()}
                    </button>
                  {/if}
                </td>
              {/each}
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>
</div>
