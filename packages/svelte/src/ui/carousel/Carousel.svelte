<script lang="ts" generics="T">
  import { ChevronLeftStrokeIcon, ChevronRightStrokeIcon } from "@liteds/icons-svelte";
  import { untrack } from "svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { IconButton } from "../icon-button";
  import { fill } from "../input-utils";
  import { type CarouselProps, LABELS, WIDTHS } from "./carousel";

  /**
   * Slides in a row that people swipe, scroll or step through. It is a real scroll area, so a finger, a wheel and the arrow
   * keys all work, and it never moves by itself.
   */
  let {
    ref = $bindable(null),
    items,
    perView = 1,
    dots = true,
    onSlideChange,
    labels,
    class: className,
    children,
    ...rest
  }: WithRef<CarouselProps<T>, "section"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  let track = $state<HTMLDivElement | null>(null);
  let at = $state(0);
  // The places the track can stop at: fewer than the slides when several fit next to each other.
  let stops = $state(untrack(() => items.length));
  let shown = 0;
  const step = (box: HTMLElement) => {
    const [first, second] = box.children as unknown as HTMLElement[];
    return second ? second.offsetLeft - first.offsetLeft : box.clientWidth;
  };
  $effect(() => {
    void items.length;
    return untrack(() => {
      const box = track;
      if (!box) return;
      const measure = () => {
        if (box.clientWidth === 0) return;
        stops = Math.max(1, Math.round((box.scrollWidth - box.clientWidth) / step(box)) + 1);
      };
      const observer = new ResizeObserver(measure);
      observer.observe(box);
      measure();
      return () => observer.disconnect();
    });
  });
  const go = (index: number) => {
    const box = track;
    box?.scrollTo({ left: index * step(box), behavior: "smooth" });
  };
  const current = $derived(Math.min(at, stops - 1));
</script>

<section
  bind:this={ref}
  data-slot="carousel"
  aria-roledescription="carousel"
  class={cn("@container flex w-full flex-col gap-3", className)}
  {...rest}
>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div
    bind:this={track}
    role="group"
    aria-label={rest["aria-label"]}
    tabindex={0}
    onscroll={(event) => {
      const box = event.currentTarget;
      const end = box.scrollLeft + box.clientWidth >= box.scrollWidth - 2;
      const index = end ? stops - 1 : Math.min(stops - 1, Math.round(box.scrollLeft / step(box)));
      if (index === shown) return;
      shown = index;
      at = index;
      onSlideChange?.(index);
    }}
    class="flex snap-x snap-mandatory [scrollbar-width:none] gap-4 overflow-x-auto overscroll-x-contain rounded-lg"
  >
    {#each items as item, i}
      <div
        role="group"
        aria-roledescription="slide"
        aria-label={fill(l.slide, { index: i + 1, total: items.length })}
        class={cn("min-w-0 shrink-0 grow-0 snap-start", WIDTHS[perView])}
      >
        {@render children(item, i)}
      </div>
    {/each}
  </div>
  {#if stops > 1}
    <div class="flex items-center justify-between gap-3">
      <div class="flex min-w-0 flex-wrap items-center">
        {#if dots}
          {#each { length: stops }, i}
            <button
              type="button"
              aria-label={fill(l.go, { index: i + 1 })}
              aria-current={i === current || undefined}
              onclick={() => go(i)}
              class="group/dot flex h-6 min-w-6 cursor-pointer items-center justify-center rounded-full"
            >
              <span
                class={cn(
                  "h-2 rounded-full transition-[width,background-color] duration-(--duration-slow)",
                  i === current ? "w-5 bg-primary" : "w-2 bg-line-strong group-hover/dot:bg-fg-muted",
                )}
              ></span>
            </button>
          {/each}
        {/if}
      </div>
      <div class="flex shrink-0 gap-2">
        <IconButton
          size="sm"
          variant="secondary"
          aria-label={l.previous}
          aria-disabled={current === 0}
          onclick={() => current > 0 && go(current - 1)}
        >
          <ChevronLeftStrokeIcon aria-hidden="true" />
        </IconButton>
        <IconButton
          size="sm"
          variant="secondary"
          aria-label={l.next}
          aria-disabled={current === stops - 1}
          onclick={() => current < stops - 1 && go(current + 1)}
        >
          <ChevronRightStrokeIcon aria-hidden="true" />
        </IconButton>
      </div>
    </div>
  {/if}
</section>
