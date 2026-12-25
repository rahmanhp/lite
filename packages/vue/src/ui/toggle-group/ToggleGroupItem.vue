<script setup lang="ts">
import { type AcceptableValue, ToggleGroupItem, type ToggleGroupItemProps } from "reka-ui";
import { type HTMLAttributes, inject, ref } from "vue";
import { cn } from "@/lib/cn";
import { SizeContext, toggleGroupItemVariants } from "./toggle-group";

interface Props extends /* @vue-ignore */ ToggleGroupItemProps {
  class?: HTMLAttributes["class"];
  value: AcceptableValue;
}
const { class: className, value } = defineProps<Props>();

const size = inject(SizeContext, ref("md"));
</script>

<template>
  <ToggleGroupItem :value="value" data-slot="toggle-group-item" :class="cn(toggleGroupItemVariants({ size }), className)">
    <slot />
  </ToggleGroupItem>
</template>
