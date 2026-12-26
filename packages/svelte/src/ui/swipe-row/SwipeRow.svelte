<script lang="ts">
  import { cn } from "@/lib/cn";
  import Render from "@/lib/Render.svelte";
  import { ACTION, FULL, type SwipeRowAction, type SwipeRowProps, TONES } from "./swipe-row";

  /**
   * A row of a list with actions behind it: swipe to the side to see them, swipe all the way to run the outer one. The
   * actions are real buttons, so Tab reaches them and opens the row by itself.
   */
  let { leading = [], trailing = [], fullSwipe = true, class: className, children, ...rest }: SwipeRowProps = $props();

  let root = $state<HTMLDivElement | null>(null);
  let x = $state(0);
  let dragging = $state(false);
  /** Far enough that letting go runs the outer action. */
  let full = $state(false);
  let press: { x: number; y: number; from: number; moved: boolean } | null = null;
  let moved = false;
  const room = $derived({ left: leading.length * ACTION, right: trailing.length * ACTION });
  const width = () => root?.offsetWidth ?? 1;
  const isFull = (at: number) =>
    fullSwipe && (at > 0 ? room.left : room.right) > 0 && Math.abs(at) > Math.max(width() * FULL, (at > 0 ? room.left : room.right) + 24);
  const onPointerMove = (event: PointerEvent & { currentTarget: HTMLDivElement }) => {
    const start = press;
    if (!start) return;
    const dx = event.clientX - start.x;
    if (!start.moved) {
      if (Math.abs(dx) < 8) return;
      // A finger that goes down the page scrolls it.
      if (Math.abs(event.clientY - start.y) > Math.abs(dx)) {
        press = null;
        return;
      }
      start.moved = true;
      moved = true;
      event.currentTarget.setPointerCapture?.(event.pointerId);
      dragging = true;
    }
    let next = start.from + dx;
    if ((next > 0 && !leading.length) || (next < 0 && !trailing.length)) next *= 0.15;
    else if (!fullSwipe) next = Math.max(-room.right - 16, Math.min(room.left + 16, next));
    x = next;
    full = isFull(next);
  };
  const onPointerUp = () => {
    const start = press;
    press = null;
    if (!start?.moved) return;
    dragging = false;
    const all = full;
    full = false;
    if (all) {
      const action = x > 0 ? leading[0] : trailing[trailing.length - 1];
      x = 0;
      action?.onSelect();
      return;
    }
    x = x > room.left / 2 && room.left ? room.left : x < -room.right / 2 && room.right ? -room.right : 0;
  };
</script>

{#snippet side(actions: readonly SwipeRowAction[], place: "leading" | "trailing")}
  {#if !!actions.length}
    {@const left = place === "leading"}
    {@const open = left ? Math.max(0, x) : Math.max(0, -x)}
    {@const outer = left ? 0 : actions.length - 1}
    <div
      data-side={place}
      onfocusin={(event) => (event.target as HTMLElement).matches(":focus-visible") && (x = left ? room.left : -room.right)}
      style:width={`${Math.max(open, left ? room.left : room.right)}px`}
      class={cn("absolute inset-y-0 flex", left ? "left-0" : "right-0", open === 0 && !dragging && "opacity-0 focus-within:opacity-100")}
    >
      {#each actions as action, i (action.label)}
        <button
          type="button"
          onclick={() => {
            x = 0;
            action.onSelect();
          }}
          class={cn(
            "flex min-w-0 cursor-pointer flex-col items-center justify-center gap-1 overflow-hidden text-caption font-medium whitespace-nowrap transition-[flex-grow] duration-(--duration-normal) focus-visible:-outline-offset-4 [&_svg]:size-5",
            // On a full swipe the outer action takes all the room, to say what letting go does.
            full && i !== outer ? "grow-0 basis-0" : "grow basis-0",
            TONES[action.tone ?? "neutral"],
          )}
        >
          <span aria-hidden="true"><Render node={action.icon} /></span>
          {action.label}
        </button>
      {/each}
    </div>
  {/if}
{/snippet}

<div
  bind:this={root}
  data-slot="swipe-row"
  class={cn("relative w-full overflow-hidden bg-bg text-left", className)}
  onfocusout={(event) => !event.currentTarget.contains(event.relatedTarget as Node | null) && (x = 0)}
  onkeydown={(event) => event.key === "Escape" && (x = 0)}
  {...rest}
>
  {@render side(leading, "leading")}<!-- A swipe is not a press on what is in the row, and a press on an open row only closes it. -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    data-slot="swipe-row-content"
    style:transform={x ? `translateX(${x}px)` : undefined}
    onpointerdown={(event) => {
      if (event.button !== 0) return;
      moved = false;
      press = { x: event.clientX, y: event.clientY, from: x, moved: false };
    }}
    onpointermove={onPointerMove}
    onpointerup={onPointerUp}
    onpointercancel={onPointerUp}
    onclickcapture={(event) => {
      if (!moved && x === 0) return;
      event.preventDefault();
      event.stopPropagation();
      if (!moved) x = 0;
      moved = false;
    }}
    ondragstart={(event) => event.preventDefault()}
    class={cn("relative z-10 touch-pan-y bg-bg select-none", !dragging && "transition-transform duration-(--duration-slow) ease-out")}
  >
    {@render children?.()}
  </div>
  {@render side(trailing, "trailing")}
</div>
