<script setup lang="ts">
import { CheckStrokeIcon, MinusStrokeIcon } from "@liteds/icons-vue";
import { CheckboxIndicator, CheckboxRoot, type CheckboxRootProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { checkboxVariants } from "./checkbox";

interface Props extends /* @vue-ignore */ CheckboxRootProps {
  class?: HTMLAttributes["class"];
  size?: "sm" | "md" | "lg";
}
const { class: className, size } = defineProps<Props>();
</script>

<template>
  <CheckboxRoot data-slot="checkbox" :class="cn(checkboxVariants({ size }), className)">
    <CheckboxIndicator class="group flex items-center justify-center">
      <CheckStrokeIcon aria-hidden="true" class="group-data-[state=indeterminate]:hidden" />
      <MinusStrokeIcon aria-hidden="true" class="hidden group-data-[state=indeterminate]:block" />
    </CheckboxIndicator>
  </CheckboxRoot>
</template>
