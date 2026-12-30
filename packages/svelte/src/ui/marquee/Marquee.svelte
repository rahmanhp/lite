<script lang="ts">
  import { PauseSolidIcon, PlaySolidIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import { css } from "@/lib/css";
  import type { WithRef } from "@/lib/node";
  import { useCalm } from "../effect-utils";
  import { LABELS, type MarqueeProps } from "./marquee";

  /**
   * A row that runs past without an end, such as logos or quotes. It stops under the mouse, while something in it has the
   * focus, and with its pause button. With reduced motion it stands still and scrolls by hand.
   */
  let {
    ref = $bindable(null),
    duration = 40,
    gap = "1rem",
    reverse = false,
    vertical = false,
    fade = true,
    pauseOnHover = true,
    labels,
    class: className,
    style,
    children,
    ...rest
  }: WithRef<MarqueeProps, "div"> = $props();

  let paused = $state(false);
  const calm = useCalm();
  const l = $derived({ ...LABELS, ...labels });
  const side = $derived(vertical ? "to bottom" : "to right");
  const run = $derived(
    cn(
      "flex shrink-0 items-stretch justify-around gap-(--marquee-gap)",
      vertical ? "min-h-full animate-marquee-y flex-col" : "min-w-full animate-marquee",
      reverse && "[animation-direction:reverse]",
      pauseOnHover && "group-hover/marquee:[animation-play-state:paused]",
      "group-focus-within/marquee:[animation-play-state:paused] motion-reduce:animate-none",
      paused && "[animation-play-state:paused]",
    ),
  );
</script>

<div
  bind:this={ref}
  data-slot="marquee"
  data-paused={paused || undefined}
  class={cn("group/marquee relative flex w-full min-w-0", vertical && "h-full min-h-0", className)}
  style:--effect-duration={`${duration}s`}
  style:--marquee-gap={gap}
  {style}
  {...rest}
>
  <!-- Without motion the row scrolls by hand, so the keyboard needs a way in too. -->
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div
    tabindex={calm.current ? 0 : undefined}
    class={cn(
      "flex min-h-0 w-full min-w-0 gap-(--marquee-gap) overflow-hidden focus-visible:-outline-offset-2",
      vertical ? "flex-col motion-reduce:overflow-y-auto" : "motion-reduce:overflow-x-auto",
    )}
    style={fade ? css({ maskImage: `linear-gradient(${side}, transparent, #000 12%, #000 88%, transparent)` }) : undefined}
  >
    <div class={run}>{@render children?.()}</div>
    <!-- The same items again, so the row never shows its end. -->
    <div aria-hidden="true" inert class={cn(run, "motion-reduce:hidden")}>{@render children?.()}</div>
  </div>
  <button
    type="button"
    aria-label={paused ? l.play : l.pause}
    onclick={() => (paused = !paused)}
    class="absolute right-2 bottom-2 inline-flex size-7 cursor-pointer items-center justify-center rounded-full border border-line bg-bg text-fg opacity-0 shadow-sm transition-opacity group-hover/marquee:opacity-100 hover:bg-muted focus-visible:opacity-100 motion-reduce:hidden pointer-coarse:opacity-100"
  >
    {#if paused}
      <PlaySolidIcon aria-hidden="true" class="size-3.5" />
    {:else}
      <PauseSolidIcon aria-hidden="true" class="size-3.5" />
    {/if}
  </button>
</div>
