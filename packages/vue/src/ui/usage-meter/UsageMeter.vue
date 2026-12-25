<script setup lang="ts">
import { computed, type HTMLAttributes, useId } from "vue";
import { cn } from "@/lib/cn";
import { LABELS, PARTS, type UsagePart } from "./usage-meter";

/**
 * How much of a plan is used up: storage, seats or messages. The color changes near the limit, and the words say the same,
 * so nobody has to read the color.
 */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  /** What is counted, such as "Storage". */
  label: string;
  used: number;
  limit: number;
  /** Writes a number the way people read it: `(n) => `${n} GB``. */
  format?: (value: number) => string;
  /** What the use is made of. The bar shows the parts, with a legend under it. */
  parts?: readonly UsagePart[];
  /** From here on, a share of the limit from 0 to 1, the bar turns to the warning color. */
  warnAt?: number;
  /** A line at the bottom, such as when the count starts again. */
  note?: string;
  /** A small button or link next to the note, such as "Upgrade". */
  action?: string;
  labels?: Partial<typeof LABELS>;
}
const {
  class: className,
  label,
  used,
  limit,
  format = (value) => value.toLocaleString("en-US"),
  parts,
  warnAt = 0.8,
  note,
  action,
  labels,
} = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
const id = useId();
const share = computed(() => (limit > 0 ? used / limit : 1));
const state = computed(() => (share.value >= 1 ? "full" : share.value >= warnAt ? "near" : "fine"));
const rest = computed(() =>
  used > limit
    ? l.value.over.replace("{over}", format(used - limit))
    : used === limit
      ? l.value.full
      : l.value.left.replace("{left}", format(limit - used)),
);
const amount = computed(() => l.value.of.replace("{used}", format(used)).replace("{limit}", format(limit)));
// Over the limit, the parts still fit in the bar.
const whole = computed(() => Math.max(limit, used, 1));
</script>

<template>
  <div data-slot="usage-meter" :data-state="state" :class="cn('flex w-full flex-col gap-2 text-left', className)">
    <div class="flex flex-wrap items-baseline justify-between gap-x-3">
      <span :id="id" class="text-small font-medium text-fg">{{ label }}</span>
      <span class="text-caption text-fg-muted tabular-nums">{{ amount }}</span>
    </div>
    <div
      role="meter"
      :aria-labelledby="id"
      :aria-valuemin="0"
      :aria-valuemax="limit"
      :aria-valuenow="Math.min(used, limit)"
      :aria-valuetext="`${amount}, ${rest}`"
      class="flex h-2 gap-0.5 overflow-hidden rounded-full bg-muted"
    >
      <template v-if="parts"
        ><span
          v-for="(part, i) in parts"
          :key="part.label"
          :style="{ width: `${(part.value / whole) * 100}%` }"
          :class="cn('h-full animate-grow-x transition-[width] duration-(--duration-slower)', PARTS[i % PARTS.length])"
        ></span></template
      ><span
        v-else
        :style="{ width: `${Math.min(1, share) * 100}%` }"
        :class="
          cn(
            'h-full animate-grow-x rounded-full transition-[width,background-color] duration-(--duration-slower)',
            { fine: 'bg-primary', near: 'bg-warning', full: 'bg-danger' }[state],
          )
        "
      ></span>
    </div>
    <ul v-if="parts" class="flex flex-wrap gap-x-4 gap-y-1">
      <li v-for="(part, i) in parts" :key="part.label" class="flex items-center gap-1.5 text-caption text-fg-muted">
        <span aria-hidden="true" :class="cn('size-2 rounded-full', PARTS[i % PARTS.length])"></span>{{ part.label
        }}<span class="text-fg tabular-nums">{{ format(part.value) }}</span>
      </li>
    </ul>
    <div class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-caption">
      <span :class="cn('tabular-nums', { fine: 'text-fg-muted', near: 'font-medium text-warning', full: 'font-medium text-danger' }[state])"
        >{{ rest
        }}<span v-if="note || $slots.note" class="font-regular text-fg-muted">
          · <slot name="note">{{ note }}</slot>
        </span>
      </span>
      <slot name="action">{{ action }}</slot>
    </div>
  </div>
</template>
