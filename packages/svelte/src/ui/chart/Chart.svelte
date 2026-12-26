<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { BAR, type ChartProps, GRID, H, W } from "./chart";

  /**
   * Figma `Web / Chart`: an r12 `bg` card with a title, 140px plot on 4 `line` grid rules, `primary` bars or a 2px
   * `link` line, and a legend. The SVG is decorative; a visually hidden table carries the numbers.
   */
  let {
    ref = $bindable(null),
    type = "bar",
    title,
    series,
    data,
    format = String,
    class: className,
    ...rest
  }: WithRef<ChartProps, "figure"> = $props();

  const max = $derived(Math.max(...data.map((d) => d.value), 1));
  const step = $derived(W / Math.max(data.length, 1));
  const y = (value: number) => H - (value / max) * (H - 8);
  const x = (i: number) => step * i + step / 2;
</script>

<figure
  bind:this={ref}
  data-slot="chart"
  class={cn("flex w-full max-w-100 flex-col gap-3 rounded-lg border border-line bg-bg p-5", className)}
  {...rest}
>
  <figcaption class="text-small font-semibold text-fg">{title}</figcaption>
  <svg viewBox={`0 0 ${W} ${H}`} class="h-35 w-full overflow-visible" preserveAspectRatio="none" aria-hidden="true">
    {#each GRID as i (i)}
      <line x1={0} x2={W} y1={(H / 3) * i} y2={(H / 3) * i} class="stroke-line" stroke-width={1} vector-effect="non-scaling-stroke"></line>
    {/each}
    {#if type === "bar"}
      {#each data as d, i (d.label)}
        <rect x={x(i) - BAR / 2} y={y(d.value)} width={BAR} height={H - y(d.value)} class="fill-primary"></rect>
      {/each}
    {:else}
      <polyline
        points={data.map((d, i) => `${x(i)},${y(d.value)}`).join(" ")}
        fill="none"
        class="stroke-link"
        stroke-width={2}
        stroke-linejoin="round"
        stroke-linecap="round"
        vector-effect="non-scaling-stroke"
      ></polyline>
    {/if}
  </svg>
  <div aria-hidden="true" class="flex items-center gap-1.5 text-caption text-fg-muted">
    <span class={cn("size-2 rounded-sm", type === "bar" ? "bg-primary" : "bg-link")}></span>
    {series}
  </div>
  <table class="sr-only">
    <caption>{`${title}, ${series}`}</caption>
    <tbody>
      {#each data as d (d.label)}
        <tr>
          <th scope="row">{d.label}</th>
          <td>{format(d.value)}</td>
        </tr>
      {/each}
    </tbody>
  </table>
</figure>
