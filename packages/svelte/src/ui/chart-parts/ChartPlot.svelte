<script lang="ts">
  import { cn } from "@/lib/cn";
  import { type ChartPlotProps, NEAR } from "./chart-parts";

  /** The plot: finds the active point and shows its tooltip. */
  let { title, hint, points, track = "mark", step = 1, class: className, children }: ChartPlotProps = $props();

  let now = $state.raw<{ index: number; keys: boolean } | null>(null);
  const active = $derived(now && now.index < points.length ? now.index : null);
  const point = $derived(active === null ? null : points[active]);
  const onPointer = (event: PointerEvent & { currentTarget: HTMLDivElement }) => {
    const mark = (event.target as Element).closest("[data-point]");
    let index = mark ? Number(mark.getAttribute("data-point")) : -1;
    if (index < 0 && track !== "mark") {
      const box = event.currentTarget.getBoundingClientRect();
      const distances = points.map((p) => {
        const across = track === "y" ? 0 : (p.x / 100) * box.width - (event.clientX - box.left);
        const down = track === "x" ? 0 : (p.y / 100) * box.height - (event.clientY - box.top);
        return Math.hypot(across, down);
      });
      const nearest = Math.min(...distances);
      if (track !== "xy" || nearest <= NEAR) index = distances.indexOf(nearest);
    }
    now = index < 0 ? null : { index, keys: false };
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") return (now = null);
    const last = points.length - 1;
    const moves: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: step, ArrowUp: -step, Home: -Infinity, End: Infinity };
    const move = moves[event.key];
    if (move === undefined || last < 0) return;
    event.preventDefault();
    const next = active === null ? (event.key === "End" ? last : 0) : active + move;
    if (Math.abs(move) === step && step > 1 && (next < 0 || next > last)) return;
    now = { index: Math.min(last, Math.max(0, next)), keys: true };
  };
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions, a11y_no_noninteractive_tabindex -->
<div
  role="group"
  aria-label={`${title}. ${hint}`}
  tabindex={0}
  data-slot="chart-plot"
  onpointermove={onPointer}
  onpointerdown={onPointer}
  onpointerleave={() => (now = null)}
  onfocusin={() => (now = now ?? (points.length ? { index: 0, keys: true } : null))}
  onfocusout={() => (now = null)}
  onkeydown={onKeyDown}
  class={cn("relative touch-pan-y rounded-sm outline-offset-4", className)}
>
  <div aria-hidden="true" class="contents">
    {@render children?.(active)}
    {#if point}
      <div
        data-slot="chart-tooltip"
        class="pointer-events-none absolute z-10 flex w-max max-w-55 flex-col gap-1 rounded-md border border-line bg-bg px-2.5 py-2 text-caption shadow-md"
        style:left={`${point.x}%`}
        style:top={`${point.y}%`}
        style:translate={`${point.x < 30 ? "0" : point.x > 70 ? "-100%" : "-50%"} ${point.y < 12 ? "12px" : "calc(-100% - 12px)"}`}
      >
        <span class="text-fg-muted">{point.label}</span>
        {#each point.rows as row, i}
          <span class="flex items-center gap-2">
            {#if row.tone}
              <span class={cn("h-0.5 w-2.5 shrink-0 rounded-full bg-current", row.tone)}></span>
            {/if}
            <span class="font-semibold text-fg tabular-nums">{row.value}</span>
            {#if row.label}
              <span class="text-fg-muted">{row.label}</span>
            {/if}
          </span>
        {/each}
      </div>
    {/if}
  </div>
  <span role="status" class="sr-only">
    {#if point && now?.keys}
      {`${point.label}: ${point.rows.map((row) => [row.label, row.value].filter(Boolean).join(" ")).join(", ")}`}
    {/if}
  </span>
</div>
