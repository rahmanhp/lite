<script setup lang="ts">
import { ToggleGroupRoot, type ToggleGroupRootProps } from "reka-ui";
import { computed, type HTMLAttributes, provide } from "vue";
import { cn } from "@/lib/cn";
import { type Size, SizeContext, toggleGroupVariants } from "./toggle-group";

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ ToggleGroupRootProps {
  class?: HTMLAttributes["class"];
  size?: Size;
}
const { class: className, size = "md" } = defineProps<Props>();

provide(
  SizeContext,
  computed(() => size),
);
</script>

<template>
  <ToggleGroupRoot data-slot="toggle-group" :class="cn(toggleGroupVariants({ size }), className)" v-bind="$attrs">
    <slot />
  </ToggleGroupRoot>
</template>
