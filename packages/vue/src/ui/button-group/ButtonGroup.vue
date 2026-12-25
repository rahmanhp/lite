<script setup lang="ts">
import { computed, type HTMLAttributes, provide } from "vue";
import { cn } from "@/lib/cn";
import { buttonGroupVariants, type Size, SizeContext } from "./button-group";

/** A row of related actions. Give it an `aria-label`; mark the active item with `aria-pressed`. */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ HTMLAttributes {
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
  <div role="group" data-slot="button-group" :class="cn(buttonGroupVariants({ size }), className)" v-bind="$attrs">
    <slot />
  </div>
</template>
