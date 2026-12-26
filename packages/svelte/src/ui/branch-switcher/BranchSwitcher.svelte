<script lang="ts">
  import { ChevronLeftStrokeIcon, ChevronRightStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { IconButton } from "../icon-button";
  import { type BranchSwitcherProps, LABELS } from "./branch-switcher";

  /** Figma `Web / Branch Switcher`: previous, "2 of 3", next. A button at the end turns off but keeps the focus. */
  let {
    ref = $bindable(null),
    count,
    onIndexChange,
    labels,
    class: className,
    index = $bindable(),
    ...rest
  }: WithRef<BranchSwitcherProps, "div"> = $props();

  const setIndex = (next: number) => {
    index = next;
    onIndexChange?.(next);
  };

  const l = $derived({ ...LABELS, ...labels });
  const step = (by: -1 | 1) => {
    const next = index + by;
    const off = next < 0 || next >= count;
    return {
      "aria-label": by < 0 ? l.previous : l.next,
      "aria-disabled": off || undefined,
      onclick: () => {
        if (!off) setIndex(next);
      },
    };
  };
</script>

{#if !(count < 2)}
  <div
    bind:this={ref}
    data-slot="branch-switcher"
    role="group"
    aria-label={l.versions}
    class={cn("inline-flex w-fit items-center gap-0.5", className)}
    {...rest}
  >
    <IconButton size="sm" {...step(-1)}>
      <ChevronLeftStrokeIcon />
    </IconButton>
    <span aria-hidden="true" class="text-caption text-fg-muted tabular-nums">{l.place(index + 1, count)}</span>
    <span role="status" class="sr-only">{l.announce(index + 1, count)}</span>
    <IconButton size="sm" {...step(1)}>
      <ChevronRightStrokeIcon />
    </IconButton>
  </div>
{/if}
