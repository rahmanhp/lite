<script setup lang="ts">
import { computed, type HTMLAttributes, watch } from "vue";
import { cn } from "@/lib/cn";
import { useExternal } from "@/lib/external";
import { LABELS, read, SECONDS, subscribe, tick, type Unit } from "./countdown";
import Digits from "./Digits.vue";

/**
 * The time left until a moment: a launch, the end of a sale, or a code that runs out. The page from the server shows
 * dashes, because only the browser knows what time it is there.
 */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  /** The moment it counts down to. */
  to: Date | number | string;
  /** The units to show, from big to small. The first one takes what is left above it. */
  units?: readonly Unit[];
  /** Big numbers in boxes with their names under them, or one line such as 04:32. */
  variant?: "boxes" | "inline";
  labels?: Partial<Record<Unit, readonly [one: string, many: string]> & { ended: string }>;
}
const { class: className, to, units = ["days", "hours", "minutes", "seconds"], variant = "boxes", labels } = defineProps<Props>();
const emit = defineEmits<{
  /** Once, when it gets to zero. */
  end: [];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const time = useExternal<number | null>(subscribe, read, null);
const left = computed(() => (time.value === null ? null : Math.max(0, Math.ceil((new Date(to).getTime() - time.value) / 1000))));
const ended = computed(() => left.value === 0);

// A new moment counts from now, not from the last tick.
watch(() => to, tick);
watch(ended, (now) => {
  if (now) emit("end");
});

const parts = computed(() =>
  units.map((unit, i) => {
    // What the units before this one left over.
    const rest = units.slice(0, i).reduce((sum, bigger) => sum % SECONDS[bigger], left.value ?? 0);
    const value = Math.floor(rest / SECONDS[unit]);
    return { unit, value, name: l.value[unit][value === 1 ? 0 : 1], text: left.value === null ? "--" : String(value).padStart(2, "0") };
  }),
);
</script>

<template>
  <div data-slot="countdown" role="timer" :data-ended="ended || undefined" :class="cn('inline-flex', className)">
    <span class="sr-only">{{ left === null ? "" : ended ? l.ended : parts.map((part) => `${part.value} ${part.name}`).join(" ") }}</span>
    <span aria-hidden="true" :class="cn('inline-flex tabular-nums', variant === 'boxes' && 'gap-2 sm:gap-3')">
      <template v-for="(part, i) in parts" :key="part.unit">
        <span
          v-if="variant === 'boxes'"
          class="flex min-w-16 flex-col items-center gap-1 rounded-lg border border-line bg-bg px-2 py-3 sm:min-w-20"
        >
          <span class="flex overflow-hidden text-h2 text-fg">
            <Digits :text="part.text" />
          </span>
          <span class="text-caption text-fg-muted">{{ part.name }}</span>
        </span>
        <span v-else class="flex">
          <span v-if="i > 0">:</span>
          <span class="flex overflow-hidden">
            <Digits :text="part.text" />
          </span>
        </span>
      </template>
    </span>
  </div>
</template>
