<script setup lang="ts">
import { computed, ref } from "vue";
import { AreaChart } from "@/components/ui/area-chart";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/cn";

/** Example content: replace it with your own. */
const content = {
  title: "Compare periods",
  now: "December 2026",
  with: "Compare with",
  periods: { month: "November 2026", year: "December 2025" },
  metric: "Number",
  short: { now: "Now", before: "Before", change: "Change" },
  hint: "Choose a row to see it in the chart.",
  weeks: ["Week 1", "Week 2", "Week 3", "Week 4"],
} as const;

type Compare = keyof typeof content.periods;

type Metric = {
  id: string;
  label: string;
  format: Intl.NumberFormatOptions;
  lowerIsBetter?: boolean;
  total: (weeks: number[]) => number;
  now: number[];
  month: number[];
  year: number[];
};

const usd: Intl.NumberFormatOptions = { style: "currency", currency: "USD", maximumFractionDigits: 0 };

const sum = (weeks: number[]) => weeks.reduce((total, week) => total + week, 0);

const average = (weeks: number[]) => sum(weeks) / weeks.length;

const METRICS: Metric[] = [
  {
    id: "revenue",
    label: "Revenue",
    format: usd,
    total: sum,
    now: [11200, 12400, 14100, 10500],
    month: [10100, 10600, 11200, 10400],
    year: [7800, 8300, 9600, 7100],
  },
  {
    id: "orders",
    label: "Orders",
    format: {},
    total: sum,
    now: [310, 342, 398, 286],
    month: [298, 305, 322, 300],
    year: [240, 251, 290, 214],
  },
  {
    id: "basket",
    label: "Average order",
    format: { ...usd, maximumFractionDigits: 2 },
    total: average,
    now: [36.13, 36.26, 35.43, 36.71],
    month: [33.89, 34.75, 34.78, 34.67],
    year: [32.5, 33.07, 33.1, 33.18],
  },
  {
    id: "returns",
    label: "Returns",
    format: {},
    lowerIsBetter: true,
    total: sum,
    now: [14, 17, 21, 18],
    month: [16, 15, 14, 15],
    year: [15, 19, 22, 17],
  },
];

const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" });

/** This month next to another one: every number with its change, and the chosen one week by week. */

const compare = ref<Compare>("month");
const selected = ref(METRICS[0]!.id);
const metric = computed(() => METRICS.find((one) => one.id === selected.value) ?? METRICS[0]!);
</script>

<template>
  <div class="flex w-full max-w-220 flex-col gap-4 @container">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
        <p class="text-small text-fg-muted">{{ content.now }}</p>
      </div>
      <Select :model-value="compare" @update:model-value="compare = $event as Compare">
        <SelectTrigger size="sm" :aria-label="content.with" class="w-44">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem v-for="[id, label] in Object.entries(content.periods)" :key="id" :value="id">{{ label }}</SelectItem>
        </SelectContent>
      </Select>
    </div>
    <AreaChart
      class="max-w-none"
      :title="metric.label"
      :series="[content.now, content.periods[compare]]"
      :format="metric.format"
      :data="content.weeks.map((label, i) => ({ label, values: [metric.now[i]!, metric[compare][i]!] }))"
    />
    <p class="text-caption text-fg-muted">{{ content.hint }}</p>
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{{ content.metric }}</TableHead>
          <TableHead class="text-right">{{ content.short.now }}</TableHead>
          <TableHead class="hidden text-right @min-[34rem]:table-cell">{{ content.short.before }}</TableHead>
          <TableHead class="text-right">{{ content.short.change }}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-for="one in METRICS" :key="one.id" :class="cn(one.id === selected && 'bg-primary-subtle')">
          <TableCell>
            <button
              type="button"
              :aria-pressed="one.id === selected"
              @click="selected = one.id"
              class="cursor-pointer rounded-sm font-medium hover:underline"
            >
              {{ one.label }}
            </button>
          </TableCell>
          <TableCell class="text-right tabular-nums">
            {{ new Intl.NumberFormat("en-US", one.format).format([one.total(one.now), one.total(one[compare])][0]!) }}
          </TableCell>
          <TableCell class="hidden text-right text-fg-muted tabular-nums @min-[34rem]:table-cell">
            {{ new Intl.NumberFormat("en-US", one.format).format([one.total(one.now), one.total(one[compare])][1]!) }}
          </TableCell>
          <TableCell class="text-right">
            <Badge
              :variant="
                (
                  one.lowerIsBetter
                    ? [one.total(one.now), one.total(one[compare])][0]! / [one.total(one.now), one.total(one[compare])][1]! - 1 < 0
                    : [one.total(one.now), one.total(one[compare])][0]! / [one.total(one.now), one.total(one[compare])][1]! - 1 > 0
                )
                  ? 'success'
                  : 'danger'
              "
            >
              {{ percent.format([one.total(one.now), one.total(one[compare])][0]! / [one.total(one.now), one.total(one[compare])][1]! - 1) }}
            </Badge>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </div>
</template>
