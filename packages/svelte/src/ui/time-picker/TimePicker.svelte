<script lang="ts">
  import { ClockStrokeIcon } from "@liteds/icons-svelte";
  import { Popover as PopoverPrimitive } from "bits-ui";
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import { fieldAction, fieldBox, fieldSizes } from "../input-utils";
  import { floatingPanel } from "../overlay-styles";
  import Column from "./Column.svelte";
  import Segment from "./Segment.svelte";
  import { LABELS, parse, type Parts, type TimePickerProps, two } from "./time-picker";

  /**
   * A time to type or to choose. Hour, minute and AM or PM are parts of one field: typing moves on to the next part, the
   * up and down arrows change it, and the clock opens columns to choose from.
   */
  let {
    defaultValue = "",
    onValueChange,
    hour12 = true,
    step = 5,
    size = "md",
    id,
    name,
    disabled = false,
    class: className,
    labels,
    "aria-label": ariaLabel,
    "aria-labelledby": labelledBy,
    "aria-describedby": describedBy,
    "aria-invalid": invalid,
    value: valueProp = $bindable(),
  }: TimePickerProps = $props();

  const setValue = (next: string) => {
    valueProp = next;
    onValueChange?.(next);
  };

  const l = $derived({ ...LABELS, ...labels });
  let parts = $state.raw(untrack(() => parse(valueProp ?? defaultValue)));
  let afternoon = $state(untrack(() => (parts.hour ?? 0) >= 12));
  let seen = untrack(() => valueProp);
  let open = $state(false);
  let box = $state<HTMLDivElement | null>(null);
  let hourField = $state<HTMLInputElement | null>(null);
  let minuteField = $state<HTMLInputElement | null>(null);
  let periodField = $state<HTMLButtonElement | null>(null);
  const text = ({ hour, minute }: Parts) => (hour === null || minute === null ? "" : `${two(hour)}:${two(minute)}`);
  // The parent set another time.
  $effect.pre(() => {
    if (valueProp !== undefined && valueProp !== seen) {
      seen = valueProp;
      if (valueProp !== untrack(() => text(parts))) {
        const next = parse(valueProp);
        parts = next;
        if (next.hour !== null) afternoon = next.hour >= 12;
      }
    }
  });
  const change = (next: Parts) => {
    const before = text(parts);
    parts = next;
    if (next.hour !== null) afternoon = next.hour >= 12;
    if (text(next) !== before) setValue(text(next));
  };
  const setPeriod = (pm: boolean) => {
    afternoon = pm;
    if (parts.hour !== null) change({ ...parts, hour: (parts.hour % 12) + (pm ? 12 : 0) });
  };
  /** From the hour on screen (1 to 12, or 0 to 23) to the 24-hour one. */
  const toHour = (shown: number) => (hour12 ? (shown % 12) + (afternoon ? 12 : 0) : shown);
  const shownHour = $derived(parts.hour === null ? null : hour12 ? parts.hour % 12 || 12 : parts.hour);
  const hours = $derived(hour12 ? [12, ...Array.from({ length: 11 }, (_, i) => i + 1)] : Array.from({ length: 24 }, (_, i) => i));
</script>

{#snippet segment(kind: "hour" | "minute", before: HTMLElement | null, after: HTMLElement | null)}
  <Segment
    bind:ref={
      () => (kind === "hour" ? hourField : minuteField),
      (field) => {
        if (kind === "hour") hourField = field;
        else minuteField = field;
      }
    }
    id={kind === "hour" ? id : undefined}
    label={l[kind]}
    min={kind === "hour" && hour12 ? 1 : 0}
    max={kind === "hour" ? (hour12 ? 12 : 23) : 59}
    value={kind === "hour" ? shownHour : parts.minute}
    {disabled}
    {invalid}
    {describedBy}
    onChange={(n) => change({ ...parts, [kind]: n === null || kind === "minute" ? n : toHour(n) })}
    onStep={(by) => {
      const now = parts[kind];
      const count = kind === "hour" ? 24 : 60;
      change({ ...parts, [kind]: now === null ? (kind === "hour" ? 9 : 0) : (now + by + count) % count });
    }}
    onBefore={() => before?.focus()}
    onAfter={() => after?.focus()}
  />
{/snippet}

<PopoverPrimitive.Root bind:open>
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
  <div
    bind:this={box}
    role="group"
    data-slot="time-picker"
    aria-label={ariaLabel}
    aria-labelledby={labelledBy}
    onmousedown={(event) => {
      if (event.target !== event.currentTarget || disabled) return;
      event.preventDefault();
      hourField?.focus();
    }}
    class={cn(fieldBox, fieldSizes[size], "w-40 cursor-text gap-0.5 pr-1.5 pl-2.5", className)}
  >
    {@render segment("hour", null, minuteField)}<span aria-hidden="true" class="text-fg-muted">:</span>{@render segment(
      "minute",
      hourField,
      periodField,
    )}{#if hour12}
      <button
        bind:this={periodField}
        type="button"
        {disabled}
        onclick={() => setPeriod(!afternoon)}
        onkeydown={(event) => {
          const key = event.key.toLowerCase();
          if (key === "a" || key === "p") setPeriod(key === "p");
          else if (key === "arrowup" || key === "arrowdown") setPeriod(!afternoon);
          else if (key === "arrowleft" || key === "backspace") minuteField?.focus();
          else return;
          event.preventDefault();
        }}
        class="cursor-pointer rounded-sm px-1 py-0.5 transition-colors hover:bg-muted focus-visible:bg-primary-subtle focus-visible:text-link focus-visible:outline-none disabled:pointer-events-none disabled:text-fg-subtle"
      >
        <span class="sr-only">{l.period},{" "}</span>{afternoon ? l.pm : l.am}
      </button>
    {/if}<PopoverPrimitive.Trigger aria-label={l.open} {disabled} class={cn(fieldAction, "ml-auto")}>
      <ClockStrokeIcon aria-hidden="true" />
    </PopoverPrimitive.Trigger>{#if name}
      <input type="hidden" {name} value={text(parts)} />
    {/if}
  </div>
  <PopoverPrimitive.Portal>
    <PopoverPrimitive.Content
      customAnchor={box}
      aria-label={l.open}
      align="start"
      sideOffset={4}
      collisionPadding={16}
      class={cn(floatingPanel, "flex divide-x divide-line rounded-md p-1")}
    >
      <Column
        label={l.hour}
        options={hours.map((n) => ({ value: n, text: hour12 ? String(n) : two(n) }))}
        value={shownHour}
        onPick={(n) => change({ hour: toHour(n), minute: parts.minute ?? 0 })}
      />
      <Column
        label={l.minute}
        options={Array.from({ length: Math.ceil(60 / step) }, (_, i) => ({ value: i * step, text: two(i * step) }))}
        value={parts.minute}
        onPick={(minute) => change({ hour: parts.hour ?? toHour(9), minute })}
      />
      {#if hour12}
        <Column
          label={l.period}
          options={[
            { value: 0, text: l.am },
            { value: 1, text: l.pm },
          ]}
          value={Number(afternoon)}
          onPick={(pm) => setPeriod(pm === 1)}
        />
      {/if}
    </PopoverPrimitive.Content>
  </PopoverPrimitive.Portal>
</PopoverPrimitive.Root>
