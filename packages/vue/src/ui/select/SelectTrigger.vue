<script setup lang="ts">
import { ChevronDownStrokeIcon } from "@liteds/icons-vue";
import { SelectIcon, SelectTrigger, type SelectTriggerProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { selectTriggerVariants } from "./select";

interface Props extends /* @vue-ignore */ SelectTriggerProps {
  class?: HTMLAttributes["class"];
  size?: "sm" | "md" | "lg";
}
const { class: className, size } = defineProps<Props>();
</script>

<template>
  <SelectTrigger data-slot="select-trigger" :class="cn(selectTriggerVariants({ size }), className)">
    <slot />
    <SelectIcon as-child>
      <ChevronDownStrokeIcon aria-hidden="true" class="size-4 shrink-0 text-fg-muted" />
    </SelectIcon>
  </SelectTrigger>
</template>
