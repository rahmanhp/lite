<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { ChartFrame, chartLabels, ChartLegend, ChartPlot } from "../chart-parts";
  import { dim, formatter, polar, seriesTone } from "../chart-utils";
  import { OUTER, type RadialChartProps, STEP, WIDTH } from "./radial-chart";

  /** Radial Chart: a few values against the same whole, each as its own ring. */
  let { ref = $bindable(null), data, max = 100, format, locale, labels, ...rest }: WithRef<RadialChartProps> = $props();

  const words = $derived(chartLabels(labels));
  const write = $derived(formatter(format, locale));
  const rings = $derived(data.map((d, i) => ({ ...d, radius: OUTER - i * STEP, share: Math.min(1, Math.max(0, d.value / max)) })));
</script>

<ChartFrame
  bind:ref
  data-slot="radial-chart"
  table={{ columns: [words.name, words.value], rows: data.map((d) => ({ label: d.label, cells: [write(d.value)] })) }}
  {...rest}
>
  <div class="flex flex-wrap items-center gap-x-6 gap-y-4">
    <ChartPlot
      title={rest.title}
      hint={words.hint}
      points={rings.map((ring) => ({ ...polar(50, ring.radius, ring.share), label: ring.label, rows: [{ value: write(ring.value) }] }))}
      class="mx-auto size-40 shrink-0 rounded-full"
    >
      {#snippet children(active)}
        <svg viewBox="0 0 100 100" class="size-full -rotate-90">
          {#each rings as ring, i}
            {@const length = 2 * Math.PI * ring.radius}
            <g data-point={i} stroke-width={WIDTH} class={cn("transition-opacity [pointer-events:stroke]", seriesTone(i), dim(active, i))}>
              <circle cx={50} cy={50} r={ring.radius} class="fill-none stroke-current opacity-15"></circle>
              {#if ring.share > 0}
                <circle
                  cx={50}
                  cy={50}
                  r={ring.radius}
                  class="fill-none stroke-current"
                  stroke-linecap="round"
                  stroke-dasharray={ring.share === 1 ? undefined : `${ring.share * length} ${length}`}
                ></circle>
              {/if}
            </g>
          {/each}
        </svg>
      {/snippet}
    </ChartPlot>
    <ChartLegend
      class="min-w-32 flex-1 flex-col flex-nowrap"
      items={data.map((d, i) => ({ label: d.label, tone: seriesTone(i), value: write(d.value) }))}
    />
  </div>
</ChartFrame>
