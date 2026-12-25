<script setup lang="ts">
import { CheckStrokeIcon } from "@liteds/icons-vue";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import type { StepStatus } from "./stepper";

/** Figma `Web / Step`: Done (`primary` with a check), Current (`link` ring), Upcoming (`line-strong` ring, muted). */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  status: StepStatus;
  /** The number shown while not done. */
  index: number;
  /** Read after the label, such as "completed" (Done is otherwise shown only by the check). */
  statusLabel?: string;
}
const { class: className, status, index, statusLabel } = defineProps<Props>();
</script>

<template>
  <li
    data-slot="step"
    :data-status="status"
    :aria-current="status === 'current' ? 'step' : undefined"
    :class="cn('flex items-center gap-2 text-small font-semibold', status === 'upcoming' ? 'text-fg-muted' : 'text-fg', className)"
  >
    <span
      aria-hidden="true"
      :class="
        cn(
          'flex size-6 shrink-0 items-center justify-center rounded-full text-caption font-medium',
          status === 'done' && 'bg-primary text-primary-fg',
          status === 'current' && 'border-2 border-link text-link',
          status === 'upcoming' && 'border border-line-strong text-fg-muted',
        )
      "
    >
      <CheckStrokeIcon v-if="status === 'done'" class="size-3.5" />
      <template v-else>{{ index }}</template>
    </span>
    <slot />
    <span v-if="statusLabel" class="sr-only">({{ statusLabel }})</span>
  </li>
</template>
