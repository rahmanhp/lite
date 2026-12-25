<script setup lang="ts">
import { ChevronDownStrokeIcon } from "@liteds/icons-vue";
import { AccordionHeader, AccordionTrigger, type AccordionTriggerProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ AccordionTriggerProps {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <AccordionHeader class="flex">
    <AccordionTrigger
      data-slot="accordion-trigger"
      :class="
        cn(
          'group flex min-h-13 flex-1 cursor-pointer items-center justify-between gap-2 py-3 text-left text-body font-medium text-fg',
          className,
        )
      "
      v-bind="$attrs"
    >
      <slot />
      <ChevronDownStrokeIcon
        aria-hidden="true"
        class="size-4 shrink-0 text-fg-muted transition-transform group-data-[state=open]:rotate-180"
      />
    </AccordionTrigger>
  </AccordionHeader>
</template>
