<script setup lang="ts">
import { AccordionItem, type AccordionItemProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

interface Props extends /* @vue-ignore */ AccordionItemProps {
  class?: HTMLAttributes["class"];
  value: string;
}
const { class: className, value } = defineProps<Props>();
</script>

<template>
  <AccordionItem :value="value" data-slot="accordion-item" :class="cn('border-b border-line', className)">
    <slot />
  </AccordionItem>
</template>
