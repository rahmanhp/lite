<script setup lang="ts">
import { ChevronDownStrokeIcon } from "@liteds/icons-vue";
import { CollapsibleTrigger, type CollapsibleTriggerProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

interface Props extends /* @vue-ignore */ CollapsibleTriggerProps {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <CollapsibleTrigger
    data-slot="collapsible-trigger"
    :class="cn('group inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-sm text-small font-semibold text-fg', className)"
  >
    <slot />
    <ChevronDownStrokeIcon
      aria-hidden="true"
      class="size-3.5 shrink-0 text-fg-muted transition-transform group-data-[state=open]:rotate-180"
    />
  </CollapsibleTrigger>
</template>
