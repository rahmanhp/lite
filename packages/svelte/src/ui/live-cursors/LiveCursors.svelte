<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { personColors } from "../data-utils";
  import { COLORS, type LiveCursorsProps, round } from "./live-cursors";

  /**
   * Shows where the others point on the same page. Put the page in it. The cursors glide between the places they get, so ten
   * updates a second look smooth. Screen readers skip them: use a Presence Bar to say who is here.
   */
  let { ref = $bindable(null), cursors, onMove, class: className, children, ...rest }: WithRef<LiveCursorsProps, "div"> = $props();
</script>

<div
  bind:this={ref}
  data-slot="live-cursors"
  onpointermove={(event) => {
    if (!onMove) return;
    const box = event.currentTarget.getBoundingClientRect();
    onMove({ x: round(((event.clientX - box.left) / box.width) * 100), y: round(((event.clientY - box.top) / box.height) * 100) });
  }}
  onpointerleave={() => onMove?.(null)}
  class={cn("relative w-full", className)}
  {...rest}
>
  {@render children?.()}
  <div aria-hidden="true" class="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-[inherit]">
    {#each cursors as cursor, i (cursor.id)}
      {@const color = personColors[cursor.color ?? COLORS[i % COLORS.length]]}
      {@const flip = cursor.x > 75}
      <div
        class="absolute inset-0 animate-fade-in transition-transform duration-(--duration-normal) ease-linear"
        style:transform={`translate(${cursor.x}%, ${cursor.y}%)`}
      >
        <svg viewBox="0 0 20 20" class="absolute top-0 left-0 size-5 drop-shadow-sm" style:fill={color}>
          <path
            d="M2.2 1.2 17.4 8c.9.4.8 1.7-.1 2l-6 1.7-2.7 5.7c-.4.9-1.7.8-2-.2L1 2.5c-.2-.8.5-1.6 1.2-1.3Z"
            class="stroke-(--liteds-white)"
            stroke-width="1.25"
          ></path>
        </svg><span
          class={cn(
            "absolute top-4 max-w-48 px-2 py-0.5 text-caption font-medium text-(--liteds-white)",
            flip ? "right-full -mr-1 rounded-lg rounded-tr-none" : "left-4 rounded-lg rounded-tl-none",
            cursor.message ? "w-max" : "truncate whitespace-nowrap",
          )}
          style:background={color}
        >
          {cursor.message ?? cursor.name}
        </span>
      </div>
    {/each}
  </div>
</div>
