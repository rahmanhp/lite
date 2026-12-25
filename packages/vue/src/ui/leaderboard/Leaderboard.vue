<script setup lang="ts">
import { CaretDownSolidIcon, CaretUpSolidIcon, MinusStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { fill } from "../input-utils";
import { PersonAvatar } from "../people-picker";
import { RollingNumber } from "../rolling-number";
import { LABELS, type LeaderboardEntry, MEDALS } from "./leaderboard";

/** People or teams by score, with their place and how it changed. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  /** In any order: the highest score comes first. The same score gives the same place. */
  entries: LeaderboardEntry[];
  /** After the score, such as "pts". */
  unit?: string;
  /** A bar under each name that shows its score next to the first. */
  bars?: boolean;
  labels?: Partial<typeof LABELS>;
}
const { class: className, entries, unit, bars = false, labels } = defineProps<Props>();

defineSlots<{
  /** At the end of a row, in place of the change. */
  end?: (props: { entry: LeaderboardEntry }) => unknown;
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const sorted = computed(() => [...entries].sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0) || b.score - a.score));
const best = computed(() => Math.max(1, ...sorted.value.map((entry) => entry.score)));
</script>

<template>
  <ol data-slot="leaderboard" role="list" :class="cn('flex w-full flex-col gap-1 text-left', className)">
    <li
      v-for="entry in sorted"
      :key="entry.id"
      :class="cn('flex min-h-13 items-center gap-3 rounded-md px-3 py-2', entry.you && 'bg-primary-subtle')"
    >
      <span
        :class="
          cn(
            'flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full text-caption font-semibold tabular-nums',
            MEDALS[(entry.rank ?? sorted.findIndex((other) => other.score === entry.score) + 1) - 1] ?? 'text-fg-muted',
          )
        "
      >
        <span class="sr-only">
          {{ fill(l.rank, { rank: entry.rank ?? sorted.findIndex((other) => other.score === entry.score) + 1 }) }}
        </span>
        <span aria-hidden="true">{{ entry.rank ?? sorted.findIndex((other) => other.score === entry.score) + 1 }}</span>
      </span>
      <PersonAvatar :person="entry" :class="cn('size-8 text-caption font-semibold', entry.you && 'bg-bg')" />
      <span class="flex min-w-0 flex-1 flex-col">
        <span class="flex min-w-0 items-baseline gap-1.5 text-small font-medium text-fg">
          <span class="truncate">{{ entry.name }}</span>
          <span v-if="entry.you" class="shrink-0 text-caption font-semibold text-link">{{ l.you }}</span>
        </span>
        <span v-if="entry.detail" class="truncate text-caption text-fg-muted">{{ entry.detail }}</span>
        <span v-if="bars" aria-hidden="true" :class="cn('mt-1.5 h-1.5 overflow-hidden rounded-full', entry.you ? 'bg-bg' : 'bg-muted')">
          <span
            class="block h-full animate-grow-x rounded-full bg-primary transition-[width] duration-(--duration-slowest)"
            :style="{ width: `${(entry.score / best) * 100}%` }"
          ></span>
        </span>
      </span>
      <span class="shrink-0 text-right text-small font-semibold text-fg">
        <RollingNumber :value="entry.score" />
        <span v-if="unit" class="text-caption font-regular text-fg-muted">{{ unit }}</span>
      </span>
      <slot v-if="$slots.end" name="end" :entry="entry" />
      <span
        v-else-if="entry.change !== undefined"
        :class="
          cn(
            'flex w-8 shrink-0 items-center justify-end gap-0.5 text-caption font-medium tabular-nums',
            entry.change > 0 ? 'text-success' : entry.change < 0 ? 'text-danger' : 'text-fg-muted',
          )
        "
      >
        <CaretUpSolidIcon v-if="entry.change > 0" aria-hidden="true" class="size-3" />
        <CaretDownSolidIcon v-else-if="entry.change < 0" aria-hidden="true" class="size-3" />
        <MinusStrokeIcon v-else aria-hidden="true" class="size-3" />
        <span v-if="entry.change !== 0" aria-hidden="true">{{ Math.abs(entry.change) }}</span>
        <span class="sr-only">
          {{ entry.change === 0 ? l.same : fill(entry.change > 0 ? l.up : l.down, { count: Math.abs(entry.change) }) }}
        </span>
      </span>
    </li>
  </ol>
</template>
