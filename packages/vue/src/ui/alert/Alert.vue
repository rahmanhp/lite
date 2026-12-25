<script setup lang="ts">
import { computed, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { alertVariants, ICONS } from "./alert";

/** Danger and Warning are announced right away (`role="alert"`); Info and Success politely (`role="status"`). */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  tone?: "success" | "warning" | "danger" | "info";
  /** Replaces the tone's icon; pass `null` for none. */
  icon?: string;
  /** Shown at the end, such as a close IconButton. */
  action?: string;
}
const { class: className, tone, icon, action } = defineProps<Props>();

const t = computed(() => tone ?? "info");
const Icon = computed(() => ICONS[t.value]);
</script>

<template>
  <div data-slot="alert" :role="t === 'danger' || t === 'warning' ? 'alert' : 'status'" :class="cn(alertVariants({ tone }), className)">
    <component v-if="(icon || $slots.icon) === undefined" :is="Icon" aria-hidden="true" />
    <slot v-else name="icon">{{ icon }}</slot>
    <div class="flex min-w-0 flex-1 flex-col gap-0.5">
      <slot />
    </div>
    <slot name="action">{{ action }}</slot>
  </div>
</template>
