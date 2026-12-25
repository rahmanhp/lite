<script setup lang="ts">
import { ChevronLeftStrokeIcon, ChevronRightStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { IconButton } from "../icon-button";
import { LABELS } from "./branch-switcher";

/** Figma `Web / Branch Switcher`: previous, "2 of 3", next. A button at the end turns off but keeps the focus. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  /** The version on screen, from 0. */
  index: number;
  /** How many versions there are. Renders nothing below 2. */
  count: number;
  labels?: Partial<typeof LABELS>;
}
const { class: className, index, count, labels } = defineProps<Props>();
const emit = defineEmits<{
  "update:index": [index: number];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const step = (by: -1 | 1) => {
  const next = index + by;
  const off = next < 0 || next >= count;
  return {
    "aria-label": by < 0 ? l.value.previous : l.value.next,
    "aria-disabled": off || undefined,
    onClick: () => {
      if (!off) emit("update:index", next);
    },
  };
};
</script>

<template>
  <div
    v-if="!(count < 2)"
    data-slot="branch-switcher"
    role="group"
    :aria-label="l.versions"
    :class="cn('inline-flex w-fit items-center gap-0.5', className)"
  >
    <IconButton size="sm" v-bind="step(-1)">
      <ChevronLeftStrokeIcon />
    </IconButton>
    <span aria-hidden="true" class="text-caption text-fg-muted tabular-nums">{{ l.place(index + 1, count) }}</span>
    <span role="status" class="sr-only">{{ l.announce(index + 1, count) }}</span>
    <IconButton size="sm" v-bind="step(1)">
      <ChevronRightStrokeIcon />
    </IconButton>
  </div>
</template>
