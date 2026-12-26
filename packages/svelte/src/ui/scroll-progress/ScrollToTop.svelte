<script lang="ts">
  import { ArrowUpStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { LABELS, RADIUS, ROUND, type ScrollToTopProps } from "./scroll-progress";
  import { useScrollProgress } from "./use-scroll-progress.svelte";

  /** A round button that goes back to the top, with the progress as a ring around it. */
  let {
    ref = $bindable(null),
    target,
    showAfter = 0.1,
    labels,
    class: className,
    onclick,
    ...rest
  }: WithRef<ScrollToTopProps, "button"> = $props();

  const progress = useScrollProgress(() => target);
  const shown = $derived(progress.current > showAfter);
</script>

<button
  bind:this={ref}
  type="button"
  data-slot="scroll-to-top"
  aria-label={labels?.top ?? LABELS.top}
  inert={!shown}
  onclick={(event) => {
    onclick?.(event);
    (target ?? window).scrollTo({ top: 0, behavior: "smooth" });
  }}
  class={cn(
    "relative inline-flex size-11 cursor-pointer items-center justify-center rounded-full bg-bg text-fg shadow-md transition-[opacity,scale,visibility,background-color] duration-(--duration-slow) ease-spring-snappy hover:bg-muted",
    !shown && "invisible scale-75 opacity-0",
    className,
  )}
  {...rest}
>
  <svg aria-hidden="true" viewBox="0 0 44 44" fill="none" stroke-width={2} class="absolute inset-0 size-full -rotate-90">
    <circle cx={22} cy={22} r={RADIUS} class="stroke-line"></circle>
    <circle
      cx={22}
      cy={22}
      r={RADIUS}
      stroke-linecap="round"
      stroke-dasharray={ROUND}
      stroke-dashoffset={ROUND * (1 - progress.current)}
      class="stroke-primary"
    ></circle>
  </svg>
  <ArrowUpStrokeIcon aria-hidden="true" class="size-5" />
</button>
