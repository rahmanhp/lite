<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { type ContextMeterProps, FILL, formatTokens, LABELS, STROKE } from "./context-meter";

  /**
   * Figma `Web / Context Meter`: how much of the memory of a conversation is used. A 16px ring with a percent, or a 4px
   * bar with the amount. `primary` below 80%, `warning` from 80%, `danger` when it is full.
   */
  let {
    ref = $bindable(null),
    used,
    total,
    variant = "ring",
    labels,
    class: className,
    ...rest
  }: WithRef<ContextMeterProps, "div"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  const percent = $derived(total > 0 ? Math.min(100, Math.max(0, Math.round((used / total) * 100))) : 0);
  const level = $derived(percent >= 100 ? "full" : percent >= 80 ? "high" : "low");
  const meter = $derived({
    role: "meter",
    "aria-label": l.context,
    "aria-valuemin": 0,
    "aria-valuemax": 100,
    "aria-valuenow": percent,
    "aria-valuetext": l.value(percent),
  });
</script>

<div
  bind:this={ref}
  data-slot="context-meter"
  data-level={level}
  class={cn("text-caption text-fg-muted", variant === "ring" ? "inline-flex w-fit" : "w-full max-w-55", className)}
  {...rest}
>
  {#if variant === "ring"}
    <div {...meter} class="flex h-5 items-center gap-1.5">
      <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke-width="2.2" class="size-4 shrink-0 -rotate-90">
        <circle cx="8" cy="8" r="6.9" class="stroke-line"></circle>
        <circle
          cx="8"
          cy="8"
          r="6.9"
          pathLength={100}
          stroke-dasharray={100}
          stroke-dashoffset={100 - percent}
          class={cn("transition-[stroke-dashoffset,stroke] duration-(--duration-slower)", STROKE[level])}
        ></circle>
      </svg>
      <span class="tabular-nums">{percent}%</span>
    </div>
  {:else}
    <div {...meter} class="flex flex-col gap-1.5">
      <span class="flex justify-between gap-3">
        <span class="text-fg">{l.context}</span>
        <span class="tabular-nums">{l.amount(formatTokens(used), formatTokens(total))}</span>
      </span>
      <span class="h-1 overflow-hidden rounded-full bg-line">
        <span
          class={cn("block h-full rounded-full transition-[width,background-color] duration-(--duration-slower)", FILL[level])}
          style:width={`${percent}%`}
        ></span>
      </span>
    </div>
  {/if}
  <span role="status" class="sr-only">{level === "low" ? "" : l[level]}</span>
</div>
