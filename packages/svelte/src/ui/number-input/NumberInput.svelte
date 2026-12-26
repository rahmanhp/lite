<script lang="ts">
  import { MinusStrokeIcon, PlusStrokeIcon } from "@liteds/icons-svelte";
  import { onMount } from "svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { fieldBox, fieldSizes, fieldText } from "../input-utils";
  import { decimals, HOLD_DELAY, HOLD_EVERY, LABELS, type NumberInputProps } from "./number-input";

  /**
   * A number with buttons to change it one step at a time. Hold a button to keep going; the arrow keys, Page Up, Page
   * Down, Home and End work too. The number is kept between `min` and `max` when the field loses focus.
   */
  let {
    ref = $bindable(null),
    defaultValue = null,
    onValueChange,
    min = -Infinity,
    max = Infinity,
    step = 1,
    size = "md",
    suffix,
    labels,
    class: className,
    disabled,
    readonly,
    onblur,
    onkeydown,
    value = $bindable(defaultValue),
    ...rest
  }: WithRef<NumberInputProps, "input"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  const setValue = (next: number | null) => {
    value = next;
    onValueChange?.(next);
  };
  let draft = $state<string | null>(null);
  let timer: ReturnType<typeof setTimeout> | undefined;
  let latest = value;
  $effect(() => {
    latest = value;
  });
  const release = () => clearTimeout(timer);
  onMount(() => release);
  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  const commit = (next: number | null) => {
    latest = next;
    draft = null;
    if (next !== value) setValue(next);
  };
  const add = (steps: number) => {
    const now = latest;
    // From an empty field, the first step lands on the lowest number (or on 0).
    const next = now === null ? clamp(0) : clamp(now + steps * step);
    const places = Math.max(decimals(step), decimals(now ?? 0));
    const rounded = Number(next.toFixed(places));
    latest = rounded;
    draft = null;
    setValue(rounded);
    return rounded;
  };
  const hold = (steps: number) => {
    release();
    const again = (delay: number) => {
      timer = setTimeout(() => {
        const next = add(steps);
        if (next > min && next < max) again(HOLD_EVERY);
      }, delay);
    };
    add(steps);
    again(HOLD_DELAY);
    window.addEventListener("pointerup", release, { once: true });
    window.addEventListener("pointercancel", release, { once: true });
  };
</script>

{#snippet stepper(steps: 1 | -1)}
  {@const end = value !== null && (steps < 0 ? value <= min : value >= max)}
  <!-- The arrow keys do the same from the field, so the buttons stay out of the Tab order. A press without a pointer: screen readers and voice control. -->
  <button
    type="button"
    tabindex={-1}
    aria-label={steps < 0 ? l.decrease : l.increase}
    disabled={disabled || readonly || end}
    onpointerdown={(event) => {
      if (event.button === 0) hold(steps);
    }}
    onclick={(event) => {
      if (event.detail === 0) add(steps);
    }}
    class={cn(
      "flex h-full shrink-0 cursor-pointer touch-manipulation items-center justify-center text-fg-muted transition-colors select-none hover:bg-muted hover:text-fg active:bg-line disabled:pointer-events-none disabled:text-fg-subtle [&_svg]:size-4",
      size === "sm" ? "w-8" : size === "md" ? "w-9" : "w-11",
      steps < 0 ? "rounded-l-md border-r border-line" : "rounded-r-md border-l border-line",
    )}
  >
    {#if steps < 0}
      <MinusStrokeIcon aria-hidden="true" />
    {:else}
      <PlusStrokeIcon aria-hidden="true" />
    {/if}
  </button>
{/snippet}

<div data-slot="number-input" class={cn(fieldBox, fieldSizes[size], className)}>
  {@render stepper(-1)}<input
    bind:this={ref}
    role="spinbutton"
    inputmode={step % 1 === 0 && min >= 0 ? "numeric" : "decimal"}
    autocomplete="off"
    value={draft ?? value ?? ""}
    {disabled}
    {readonly}
    aria-valuenow={value ?? undefined}
    aria-valuemin={Number.isFinite(min) ? min : undefined}
    aria-valuemax={Number.isFinite(max) ? max : undefined}
    aria-valuetext={suffix && value !== null ? `${value} ${suffix}` : undefined}
    oninput={(event) => {
      const field = event.currentTarget;
      const text = field.value.replace(",", ".");
      // The field keeps what was typed until it is told otherwise.
      if (!/^-?\d*\.?\d*$/.test(text)) {
        field.value = String(draft ?? value ?? "");
        return;
      }
      if (field.value !== text) field.value = text;
      draft = text;
      const number = text === "" ? null : Number(text);
      if (number === null || (!Number.isNaN(number) && text !== "-" && text !== ".")) setValue(number);
    }}
    onblur={(event) => {
      onblur?.(event);
      if (draft !== null) commit(value === null ? null : clamp(value));
    }}
    onkeydown={(event) => {
      onkeydown?.(event);
      if (event.defaultPrevented || disabled || readonly) return;
      if (event.key === "ArrowUp") add(1);
      else if (event.key === "ArrowDown") add(-1);
      else if (event.key === "PageUp") add(10);
      else if (event.key === "PageDown") add(-10);
      else if (event.key === "Home" && Number.isFinite(min)) commit(min);
      else if (event.key === "End" && Number.isFinite(max)) commit(max);
      else return;
      event.preventDefault();
    }}
    class={cn(fieldText, "px-2 text-center tabular-nums")}
    {...rest}
  />{#if suffix}
    <span aria-hidden="true" class="shrink-0 pr-3 text-fg-muted">{suffix}</span>
  {/if}{@render stepper(1)}
</div>
