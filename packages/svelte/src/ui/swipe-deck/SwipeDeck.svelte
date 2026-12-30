<script lang="ts">
  import { ArrowCounterClockwiseStrokeIcon, CancelStrokeIcon, HeartStrokeIcon } from "@liteds/icons-svelte";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import Render from "@/lib/Render.svelte";
  import { IconButton } from "../icon-button";
  import { fill } from "../input-utils";
  import { FAR, LABELS, type SwipeDeckProps, type SwipeSide } from "./swipe-deck";

  /** One card at a time, thrown left or right to decide. The buttons and the arrow keys do the same. */
  let {
    ref = $bindable(null),
    cards,
    onSwipe,
    onUndo,
    empty,
    icons,
    labels,
    class: className,
    ...rest
  }: WithRef<SwipeDeckProps, "section"> = $props();

  const l = $derived({ ...LABELS, ...labels });
  const id = $props.id();
  let gone = $state.raw<{ id: string; side: SwipeSide }[]>([]);
  let drag = $state.raw<{ from: number; x: number } | null>(null);
  let said = $state("");
  let last = { x: 0, at: 0, speed: 0 };
  const left = $derived(cards.filter((card) => !gone.some((item) => item.id === card.id)));
  const top = $derived(left[0]);
  const x = $derived(drag?.x ?? 0);
  const swipe = (side: SwipeSide) => {
    const [card, next] = left;
    if (!card) return;
    gone = [...gone, { id: card.id, side }];
    drag = null;
    said = `${fill(l.chose, { name: card.label, choice: l[side] })}. ${next ? next.label : l.done}`;
    onSwipe?.(card, side);
  };
  const undo = () => {
    const back = cards.find((card) => card.id === gone[gone.length - 1]?.id);
    gone = gone.slice(0, -1);
    if (!back) return;
    said = back.label;
    onUndo?.(back);
  };
  const hold = $derived({
    onpointerdown: (event: PointerEvent & { currentTarget: HTMLElement }) => {
      if (event.button !== 0 || (event.target as HTMLElement).closest("a, button, input")) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      last = { x: event.clientX, at: event.timeStamp, speed: 0 };
      drag = { from: event.clientX, x: 0 };
    },
    onpointermove: (event: PointerEvent & { currentTarget: HTMLElement }) => {
      if (!drag) return;
      const time = event.timeStamp - last.at;
      if (time > 0) last = { x: event.clientX, at: event.timeStamp, speed: (event.clientX - last.x) / time };
      drag = { ...drag, x: event.clientX - drag.from };
    },
    onpointerup: () => {
      // Far enough, or a quick flick in the same direction.
      const flick = Math.abs(last.speed) > 0.5 && Math.abs(x) > 24 && Math.sign(last.speed) === Math.sign(x);
      if (Math.abs(x) > FAR || flick) swipe(x > 0 ? "right" : "left");
      else drag = null;
    },
    onpointercancel: () => (drag = null),
  });
  const sure = $derived(Math.min(1, Math.abs(x) / FAR));
  // The last card that left stays for its way out; the next two show behind the top one.
  const leaving = $derived(gone[gone.length - 1]);
  const drawn = $derived([...cards.filter((card) => card.id === leaving?.id), ...left.slice(0, 3)]);
</script>

<section bind:this={ref} data-slot="swipe-deck" class={cn("flex w-full max-w-80 flex-col gap-4", className)} {...rest}>
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions, a11y_no_noninteractive_tabindex -->
  <div
    role="group"
    aria-label={top ? top.label : l.done}
    aria-describedby={`${id}-left`}
    tabindex={0}
    onkeydown={(event) => {
      if (event.target !== event.currentTarget) return;
      if (event.key === "ArrowLeft") swipe("left");
      else if (event.key === "ArrowRight") swipe("right");
      else if (event.key === "Backspace" && gone.length > 0) undo();
      else return;
      event.preventDefault();
    }}
    class="relative aspect-[4/5] w-full rounded-xl"
  >
    {#if !top}
      <div
        class="absolute inset-0 flex animate-fade-in items-center justify-center rounded-xl border border-dashed border-line-strong p-6 text-center text-small text-fg-muted"
      >
        <Render node={empty ?? l.done} />
      </div>
    {/if}{#each drawn as card (card.id)}
      {@const place = left.indexOf(card)}
      {@const out = place < 0}
      {@const isTop = place === 0}
      <div
        aria-hidden={!isTop}
        inert={!isTop}
        {...isTop ? hold : {}}
        style:z-index={out ? 4 : 3 - place}
        style:transform={out
          ? `translateX(${leaving.side === "right" ? 140 : -140}%) rotate(${leaving.side === "right" ? 16 : -16}deg)`
          : isTop
            ? `translateX(${x}px) rotate(${x / 18}deg)`
            : `translateY(${place * 10}px) scale(${1 - place * 0.04})`}
        class={cn(
          "absolute inset-0 overflow-hidden rounded-xl border border-line bg-bg text-left shadow-md select-none [&_img]:pointer-events-none",
          out && "pointer-events-none opacity-0",
          isTop && "cursor-grab touch-pan-y active:cursor-grabbing",
          !(isTop && drag) && "transition-[transform,opacity] duration-(--duration-slower) ease-out",
        )}
      >
        <Render node={card.content} />{#if isTop && x !== 0}
          <span
            aria-hidden="true"
            style:opacity={sure}
            class={cn(
              "absolute top-4 rounded-md px-3 py-1 text-small font-semibold",
              x > 0 ? "left-4 bg-success-subtle text-success" : "right-4 bg-danger-subtle text-danger",
            )}
          >
            {x > 0 ? l.right : l.left}
          </span>
        {/if}
      </div>
    {/each}
  </div>
  <div class="flex items-center justify-center gap-4 pt-2">
    <IconButton
      variant="secondary"
      size="lg"
      aria-label={l.left}
      aria-disabled={!top}
      onclick={() => swipe("left")}
      class="rounded-full text-danger"
    >
      {#if icons?.left}
        <Render node={icons?.left} />
      {:else}
        <CancelStrokeIcon aria-hidden="true" />
      {/if}
    </IconButton>
    <IconButton
      variant="secondary"
      size="md"
      aria-label={l.undo}
      aria-disabled={gone.length === 0}
      onclick={() => gone.length > 0 && undo()}
      class="rounded-full"
    >
      <ArrowCounterClockwiseStrokeIcon aria-hidden="true" />
    </IconButton>
    <IconButton
      variant="secondary"
      size="lg"
      aria-label={l.right}
      aria-disabled={!top}
      onclick={() => swipe("right")}
      class="rounded-full text-success"
    >
      {#if icons?.right}
        <Render node={icons?.right} />
      {:else}
        <HeartStrokeIcon aria-hidden="true" />
      {/if}
    </IconButton>
  </div>
  <p id={`${id}-left`} class="text-center text-caption text-fg-muted tabular-nums">{fill(l.remaining, { count: left.length })}</p>
  <span role="status" class="sr-only">{said}</span>
</section>
