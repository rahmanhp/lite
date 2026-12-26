<script lang="ts">
  import { CancelStrokeIcon } from "@liteds/icons-svelte";
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { fill } from "../input-utils";
  import { type ActionBarProps, LABELS, POSITIONS } from "./action-bar";

  /**
   * What you can do with the selected rows or files. It comes up when something is selected and goes away with the
   * selection, so the page itself never moves.
   */
  let {
    ref = $bindable(null),
    count,
    onClear,
    position = "fixed",
    labels,
    class: className,
    onkeydown,
    children,
    ...rest
  }: WithRef<ActionBarProps, "div"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  const open = $derived(count > 0);
  // While the bar goes away it keeps the last number, not "0 selected".
  let last = $state(untrack(() => count));
  $effect.pre(() => {
    if (open) last = count;
  });
</script>

<div
  bind:this={ref}
  data-slot="action-bar"
  role="group"
  aria-label={l.bar}
  inert={!open}
  class={cn(
    "flex w-max max-w-[calc(100%-2rem)] items-center gap-1 rounded-lg border border-line bg-bg p-1.5 text-fg shadow-lg transition-[opacity,translate,visibility] duration-(--duration-slow) ease-spring-snappy",
    POSITIONS[position],
    !open && "invisible translate-y-4 opacity-0",
    className,
  )}
  onkeydown={(event) => {
    onkeydown?.(event);
    if (event.key === "Escape" && !event.defaultPrevented) onClear();
  }}
  {...rest}
>
  <span role="status" class="px-2.5 text-small font-medium whitespace-nowrap tabular-nums">{fill(l.selected, { count: last })}</span>
  <span aria-hidden="true" class="h-5 w-px shrink-0 bg-line"></span>
  <div class="flex min-w-0 items-center gap-0.5 overflow-x-auto">
    {@render children?.()}
  </div>
  <span aria-hidden="true" class="h-5 w-px shrink-0 bg-line"></span>
  <button
    type="button"
    aria-label={l.clear}
    onclick={onClear}
    class="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-fg-muted transition-colors hover:bg-muted hover:text-fg [&_svg]:size-4"
  >
    <CancelStrokeIcon aria-hidden="true" />
  </button>
</div>
