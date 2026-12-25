<script setup lang="ts">
import { type HTMLAttributes, onBeforeUnmount, onMounted, useTemplateRef } from "vue";
import { cn } from "@/lib/cn";
import { useCommand } from "./command";

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  /** Names the results for screen readers. */
  label?: string;
}
const { class: className, label = "Suggestions" } = defineProps<Props>();

const { list, listId } = useCommand();
const element = useTemplateRef<HTMLDivElement>("element");
onMounted(() => (list.value = element.value));
onBeforeUnmount(() => (list.value = null));
</script>

<template>
  <div
    :id="listId"
    ref="element"
    data-slot="command-list"
    role="listbox"
    tabindex="-1"
    :aria-label="label"
    :class="cn('max-h-75 overflow-y-auto bg-bg px-1 pt-1 pb-2', className)"
  >
    <slot />
  </div>
</template>
