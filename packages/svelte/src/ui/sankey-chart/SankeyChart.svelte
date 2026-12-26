<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { ChartFrame, chartLabels, ChartPlot } from "../chart-parts";
  import { formatter, seriesTone } from "../chart-utils";
  import { layout, NODE, type SankeyChartProps } from "./sankey-chart";

  /** Sankey Chart: how an amount splits and joins on its way, such as from traffic source to page to result. */
  let { ref = $bindable(null), links, height = 240, format, locale, labels, ...rest }: WithRef<SankeyChartProps> = $props();

  const words = $derived(chartLabels(labels));
  const write = $derived(formatter(format, locale));
  const { nodes, flows } = $derived(layout(links));
  const count = $derived(nodes.length);
  /** Lit marks: a block lights up its flows, a flow lights up only itself. */
  const lit = (active: number | null, flow: number) => {
    if (active === null) return false;
    if (active >= count) return active - count === flow;
    return flows[flow].from === nodes[active].name || flows[flow].to === nodes[active].name;
  };
</script>

<ChartFrame
  bind:ref
  data-slot="sankey-chart"
  table={{
    columns: [words.name, words.value],
    rows: links.map((link) => ({ label: `${link.from} → ${link.to}`, cells: [write(link.value)] })),
  }}
  {...rest}
>
  <div style:height={`${height}px`}>
    <ChartPlot
      title={rest.title}
      hint={words.hint}
      class="h-full"
      points={[
        ...nodes.map((node) => ({ x: node.x + NODE / 2, y: node.y + node.h / 2, label: node.name, rows: [{ value: write(node.value) }] })),
        ...flows.map((flow) => ({
          x: (flow.x1 + flow.x2) / 2,
          y: (flow.y1 + flow.y2 + flow.h) / 2,
          label: `${flow.from} → ${flow.to}`,
          rows: [{ value: write(flow.value) }],
        })),
      ]}
    >
      {#snippet children(active)}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" class={cn("absolute inset-0 size-full", seriesTone(0))}>
          {#each flows as flow, i}
            {@const middle = (flow.x1 + flow.x2) / 2}
            <path
              data-point={count + i}
              d={`M${flow.x1},${flow.y1} C${middle},${flow.y1} ${middle},${flow.y2} ${flow.x2},${flow.y2} V${flow.y2 + flow.h} C${middle},${flow.y2 + flow.h} ${middle},${flow.y1 + flow.h} ${flow.x1},${flow.y1 + flow.h} Z`}
              class={cn("fill-current transition-opacity", lit(active, i) ? "opacity-45" : "opacity-20")}
            ></path>
          {/each}
        </svg>
        {#each nodes as node, i}
          <span
            data-point={i}
            class={cn("absolute rounded-sm bg-current", seriesTone(0))}
            style:left={`${node.x}%`}
            style:top={`${node.y}%`}
            style:width={`${NODE}%`}
            style:height={`${node.h}%`}
          ></span>
        {/each}
        {#each nodes as node, i}
          <span
            class={cn(
              "pointer-events-none absolute -translate-y-1/2 px-1.5 text-caption font-medium whitespace-nowrap text-fg",
              node.last && "-translate-x-full",
            )}
            style:left={`${node.last ? node.x : node.x + NODE}%`}
            style:top={`${node.y + node.h / 2}%`}
          >
            {node.name}
          </span>
        {/each}
      {/snippet}
    </ChartPlot>
  </div>
</ChartFrame>
