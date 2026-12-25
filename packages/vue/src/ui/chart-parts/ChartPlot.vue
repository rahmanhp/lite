<script setup lang="ts">
import { computed, type HTMLAttributes, shallowRef } from "vue";
import { cn } from "@/lib/cn";
import { type ChartPoint, NEAR } from "./chart-parts";

/** The plot: finds the active point and shows its tooltip. */

const {
  title,
  hint,
  points,
  track = "mark",
  step = 1,
  class: className,
} = defineProps<{
  title: string;
  hint: string;
  points: ChartPoint[];
  /** What the pointer picks: the mark under it (`data-point`), or else the nearest point across, down or both ways. */
  track?: "mark" | "x" | "y" | "xy";
  /** How many points the up and down keys move, for a grid. */
  step?: number;
  class?: HTMLAttributes["class"];
}>();

const state = shallowRef<{ index: number; keys: boolean } | null>(null);
const active = computed(() => (state.value && state.value.index < points.length ? state.value.index : null));
const point = computed(() => (active.value === null ? null : points[active.value]));

const onPointer = (event: PointerEvent) => {
  const mark = (event.target as Element).closest("[data-point]");
  let index = mark ? Number(mark.getAttribute("data-point")) : -1;
  if (index < 0 && track !== "mark") {
    const box = (event.currentTarget as HTMLDivElement).getBoundingClientRect();
    const distances = points.map((p) => {
      const across = track === "y" ? 0 : (p.x / 100) * box.width - (event.clientX - box.left);
      const down = track === "x" ? 0 : (p.y / 100) * box.height - (event.clientY - box.top);
      return Math.hypot(across, down);
    });
    const nearest = Math.min(...distances);
    if (track !== "xy" || nearest <= NEAR) index = distances.indexOf(nearest);
  }
  state.value = index < 0 ? null : { index, keys: false };
};

const onKeyDown = (event: KeyboardEvent) => {
  if (event.key === "Escape") return (state.value = null);
  const last = points.length - 1;
  const moves: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: step, ArrowUp: -step, Home: -Infinity, End: Infinity };
  const move = moves[event.key];
  if (move === undefined || last < 0) return;
  event.preventDefault();
  const next = active.value === null ? (event.key === "End" ? last : 0) : active.value + move;
  if (Math.abs(move) === step && step > 1 && (next < 0 || next > last)) return;
  state.value = { index: Math.min(last, Math.max(0, next)), keys: true };
};
</script>

<template>
  <div
    role="group"
    :aria-label="`${title}. ${hint}`"
    :tabindex="0"
    data-slot="chart-plot"
    @pointermove="onPointer"
    @pointerdown="onPointer"
    @pointerleave="state = null"
    @focusin="state = state ?? (points.length ? { index: 0, keys: true } : null)"
    @focusout="state = null"
    @keydown="onKeyDown"
    :class="cn('relative touch-pan-y rounded-sm outline-offset-4', className)"
  >
    <div aria-hidden="true" class="contents">
      <slot :active="active" />
      <div
        v-if="point"
        data-slot="chart-tooltip"
        class="pointer-events-none absolute z-10 flex w-max max-w-55 flex-col gap-1 rounded-md border border-line bg-bg px-2.5 py-2 text-caption shadow-md"
        :style="{
          left: `${point.x}%`,
          top: `${point.y}%`,
          translate: `${point.x < 30 ? '0' : point.x > 70 ? '-100%' : '-50%'} ${point.y < 12 ? '12px' : 'calc(-100% - 12px)'}`,
        }"
      >
        <span class="text-fg-muted">{{ point.label }}</span>
        <span v-for="(row, i) in point.rows" :key="i" class="flex items-center gap-2">
          <span v-if="row.tone" :class="cn('h-0.5 w-2.5 shrink-0 rounded-full bg-current', row.tone)"></span>
          <span class="font-semibold text-fg tabular-nums">{{ row.value }}</span>
          <span v-if="row.label" class="text-fg-muted">{{ row.label }}</span>
        </span>
      </div>
    </div>
    <span role="status" class="sr-only">
      <template v-if="point && state?.keys">
        {{ `${point.label}: ${point.rows.map((row) => [row.label, row.value].filter(Boolean).join(" ")).join(", ")}` }}
      </template>
    </span>
  </div>
</template>
