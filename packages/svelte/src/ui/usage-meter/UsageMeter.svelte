<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import { LABELS, PARTS, type UsageMeterProps } from "./usage-meter";

  /**
   * How much of a plan is used up: storage, seats or messages. The color changes near the limit, and the words say the same,
   * so nobody has to read the color.
   */
  let {
    ref = $bindable(null),
    label,
    used,
    limit,
    format = (value) => value.toLocaleString("en-US"),
    parts,
    warnAt = 0.8,
    note,
    action,
    labels,
    class: className,
    ...others
  }: WithRef<UsageMeterProps, "div"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  const id = $props.id();
  const share = $derived(limit > 0 ? used / limit : 1);
  const now = $derived(share >= 1 ? "full" : share >= warnAt ? "near" : "fine");
  const rest = $derived(
    used > limit
      ? l.over.replace("{over}", format(used - limit))
      : used === limit
        ? l.full
        : l.left.replace("{left}", format(limit - used)),
  );
  const amount = $derived(l.of.replace("{used}", format(used)).replace("{limit}", format(limit)));
  // Over the limit, the parts still fit in the bar.
  const whole = $derived(Math.max(limit, used, 1));
</script>

<div bind:this={ref} data-slot="usage-meter" data-state={now} class={cn("flex w-full flex-col gap-2 text-left", className)} {...others}>
  <div class="flex flex-wrap items-baseline justify-between gap-x-3">
    <span {id} class="text-small font-medium text-fg">{label}</span>
    <span class="text-caption text-fg-muted tabular-nums">{amount}</span>
  </div>
  <div
    role="meter"
    aria-labelledby={id}
    aria-valuemin={0}
    aria-valuemax={limit}
    aria-valuenow={Math.min(used, limit)}
    aria-valuetext={`${amount}, ${rest}`}
    class="flex h-2 gap-0.5 overflow-hidden rounded-full bg-muted"
  >
    {#if parts}
      {#each parts as part, i (part.label)}
        <span
          style:width={`${(part.value / whole) * 100}%`}
          class={cn("h-full animate-grow-x transition-[width] duration-(--duration-slower)", PARTS[i % PARTS.length])}
        ></span>
      {/each}
    {:else}
      <span
        style:width={`${Math.min(1, share) * 100}%`}
        class={cn(
          "h-full animate-grow-x rounded-full transition-[width,background-color] duration-(--duration-slower)",
          { fine: "bg-primary", near: "bg-warning", full: "bg-danger" }[now],
        )}
      ></span>
    {/if}
  </div>
  {#if parts}
    <ul class="flex flex-wrap gap-x-4 gap-y-1">
      {#each parts as part, i (part.label)}
        <li class="flex items-center gap-1.5 text-caption text-fg-muted">
          <span aria-hidden="true" class={cn("size-2 rounded-full", PARTS[i % PARTS.length])}></span>
          {part.label}
          <span class="text-fg tabular-nums">{format(part.value)}</span>
        </li>
      {/each}
    </ul>
  {/if}
  <div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-caption">
    <span class={cn("tabular-nums", { fine: "text-fg-muted", near: "font-medium text-warning", full: "font-medium text-danger" }[now])}>
      {rest}{#if note}
        <span class="font-regular text-fg-muted">{" "}· <Render node={note} /></span>
      {/if}
    </span>
    <Render node={action} />
  </div>
</div>
