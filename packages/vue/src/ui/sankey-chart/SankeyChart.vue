<script setup lang="ts">
import { computed } from "vue";
import { cn } from "@/lib/cn";
import { ChartFrame, chartLabels, type ChartLabels, ChartPlot } from "../chart-parts";
import { type ChartFormat, formatter, seriesTone } from "../chart-utils";
import { layout, NODE, type SankeyLink } from "./sankey-chart";

/** Sankey Chart: how an amount splits and joins on its way, such as from traffic source to page to result. */

/** Passed on as they are. */
interface Inherited {
  /** Shows the table with the numbers under the chart. Screen readers always get it. */
  showTable?: boolean;
}
interface Props extends /* @vue-ignore */ Inherited {
  /** Says what the chart measures, such as "Visitors". */
  title: string;
  /** One line under the title, such as the period. */
  description?: string;
  /** How numbers are written: `Intl.NumberFormat` options or a function. */
  format?: ChartFormat;
  locale?: string;
  /** Replaces the built-in words. */
  labels?: Partial<ChartLabels>;
  /** The flows. Every name used in `from` or `to` becomes a block. */
  links: SankeyLink[];
  /** Height of the plot in pixels. */
  height?: number;
}
const { title, description, format, locale, labels, links, height = 240 } = defineProps<Props>();

const words = computed(() => chartLabels(labels));
const write = computed(() => formatter(format, locale));
const nodesFlows = computed(() => layout(links));
const count = computed(() => nodesFlows.value.nodes.length);

/** Lit marks: a block lights up its flows, a flow lights up only itself. */
const lit = (active: number | null, flow: number) => {
  if (active === null) return false;
  if (active >= count.value) return active - count.value === flow;
  return (
    nodesFlows.value.flows[flow]!.from === nodesFlows.value.nodes[active]!.name ||
    nodesFlows.value.flows[flow]!.to === nodesFlows.value.nodes[active]!.name
  );
};
</script>

<template>
  <ChartFrame
    data-slot="sankey-chart"
    :table="{
      columns: [words.name, words.value],
      rows: links.map((link) => ({ label: `${link.from} → ${link.to}`, cells: [write(link.value)] })),
    }"
    :title="title"
    :description="description"
  >
    <div :style="{ height: `${height}px` }">
      <ChartPlot
        :title="title"
        :hint="words.hint"
        class="h-full"
        :points="[
          ...nodesFlows.nodes.map((node) => ({
            x: node.x + NODE / 2,
            y: node.y + node.h / 2,
            label: node.name,
            rows: [{ value: write(node.value) }],
          })),
          ...nodesFlows.flows.map((flow) => ({
            x: (flow.x1 + flow.x2) / 2,
            y: (flow.y1 + flow.y2 + flow.h) / 2,
            label: `${flow.from} → ${flow.to}`,
            rows: [{ value: write(flow.value) }],
          })),
        ]"
      >
        <template #default="{ active }">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" :class="cn('absolute inset-0 size-full', seriesTone(0))">
            <path
              v-for="(flow, i) in nodesFlows.flows"
              :key="i"
              :data-point="count + i"
              :d="`M${flow.x1},${flow.y1} C${(flow.x1 + flow.x2) / 2},${flow.y1} ${(flow.x1 + flow.x2) / 2},${flow.y2} ${flow.x2},${flow.y2} V${flow.y2 + flow.h} C${(flow.x1 + flow.x2) / 2},${flow.y2 + flow.h} ${(flow.x1 + flow.x2) / 2},${flow.y1 + flow.h} ${flow.x1},${flow.y1 + flow.h} Z`"
              :class="cn('fill-current transition-opacity', lit(active, i) ? 'opacity-45' : 'opacity-20')"
            ></path>
          </svg>
          <span
            v-for="(node, i) in nodesFlows.nodes"
            :key="i"
            :data-point="i"
            :class="cn('absolute rounded-sm bg-current', seriesTone(0))"
            :style="{ left: `${node.x}%`, top: `${node.y}%`, width: `${NODE}%`, height: `${node.h}%` }"
          ></span>
          <span
            v-for="(node, i) in nodesFlows.nodes"
            :key="i"
            :class="
              cn(
                'pointer-events-none absolute -translate-y-1/2 px-1.5 text-caption font-medium whitespace-nowrap text-fg',
                node.last && '-translate-x-full',
              )
            "
            :style="{ left: `${node.last ? node.x : node.x + NODE}%`, top: `${node.y + node.h / 2}%` }"
          >
            {{ node.name }}
          </span>
        </template>
      </ChartPlot>
    </div>
  </ChartFrame>
</template>
