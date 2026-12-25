<script setup lang="ts">
import { type HTMLAttributes, useTemplateRef } from "vue";
import { cn } from "@/lib/cn";
import { menuItem } from "../overlay-styles";
import { useCommandOption } from "./command";

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "onSelect"> {
  class?: HTMLAttributes["class"];
  /** What the search looks at. The words in the item when left out. */
  value?: string;
  disabled?: boolean;
}
const { class: className, value, disabled } = defineProps<Props>();
const emit = defineEmits<{
  /** A press, or Enter while it is highlighted. */
  select: [];
}>();

const element = useTemplateRef<HTMLDivElement>("element");
const { id, shown, active, highlight } = useCommandOption(
  element,
  () => value,
  () => !disabled && emit("select"),
);
</script>

<template>
  <div
    v-if="shown"
    :id="id"
    ref="element"
    data-slot="command-item"
    role="option"
    :aria-selected="active"
    :data-selected="active"
    :aria-disabled="disabled"
    :data-disabled="disabled"
    :class="cn(menuItem, 'data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50', className)"
    @pointermove="!disabled && highlight()"
    @click="!disabled && emit('select')"
  >
    <slot />
  </div>
</template>
