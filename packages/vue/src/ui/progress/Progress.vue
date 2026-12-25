<script setup lang="ts">
import { ProgressIndicator, ProgressRoot, type ProgressRootProps } from "reka-ui";
import { computed, type HTMLAttributes, useId } from "vue";
import { cn } from "@/lib/cn";

/** Figma `Web / Progress`: 6px `muted` track, `primary` bar (`success` at 100%), optional label row. */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ ProgressRootProps {
  class?: HTMLAttributes["class"];
  value: number;
  /** Visible label above the bar, with the percentage. Without it, pass `aria-label`. */
  label?: string;
}
const { class: className, value, label } = defineProps<Props>();

const labelId = useId();
const done = computed(() => value >= 100);
</script>

<template>
  <ProgressRoot
    v-if="!(label || $slots.label)"
    data-slot="progress"
    :get-value-label="() => undefined"
    :get-value-text="(now) => `${Math.round(now ?? 0)}%`"
    :model-value="value"
    :max="100"
    :aria-labelledby="label || $slots.label ? labelId : undefined"
    :class="cn('relative h-1.5 w-full overflow-hidden rounded-full bg-muted', !(label || $slots.label) && className)"
    v-bind="$attrs"
  >
    <ProgressIndicator
      :class="cn('h-full rounded-full transition-[width]', done ? 'bg-success' : 'bg-primary')"
      :style="{ width: `${Math.min(100, Math.max(0, value))}%` }"
    />
  </ProgressRoot>
  <div v-else :class="cn('flex w-full flex-col gap-1.5', className)">
    <div class="flex items-center justify-between gap-2 text-caption">
      <span :id="labelId" class="font-medium text-fg">
        <slot name="label">{{ label }}</slot>
      </span>
      <span aria-hidden="true" class="text-fg-muted">{{ Math.round(value) }}%</span>
    </div>
    <ProgressRoot
      data-slot="progress"
      :get-value-label="() => undefined"
      :get-value-text="(now) => `${Math.round(now ?? 0)}%`"
      :model-value="value"
      :max="100"
      :aria-labelledby="label || $slots.label ? labelId : undefined"
      :class="cn('relative h-1.5 w-full overflow-hidden rounded-full bg-muted', !(label || $slots.label) && className)"
      v-bind="$attrs"
    >
      <ProgressIndicator
        :class="cn('h-full rounded-full transition-[width]', done ? 'bg-success' : 'bg-primary')"
        :style="{ width: `${Math.min(100, Math.max(0, value))}%` }"
      />
    </ProgressRoot>
  </div>
</template>
