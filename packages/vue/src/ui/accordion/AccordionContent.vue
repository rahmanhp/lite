<script setup lang="ts">
import { AccordionContent, type AccordionContentProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

interface Props extends /* @vue-ignore */ AccordionContentProps {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <AccordionContent data-slot="accordion-content" class="text-small text-fg-muted">
    <div :class="cn('pb-4', className)">
      <slot />
    </div>
  </AccordionContent>
</template>
