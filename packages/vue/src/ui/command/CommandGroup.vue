<script setup lang="ts">
import { computed, type HTMLAttributes, provide, useId } from "vue";
import { cn } from "@/lib/cn";
import { CommandGroupKey, useCommand } from "./command";

/** A group with its Caption label (`heading`). It hides when none of its items fit. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  heading?: string;
}
const { class: className, heading } = defineProps<Props>();

const { options, matches, ready } = useCommand();
const id = useId();
provide(CommandGroupKey, id);
const shown = computed(() => !ready.value || [...matches.value].some((option) => options.get(option)?.group === id));
</script>

<template>
  <div v-show="shown" role="presentation" :class="cn('flex flex-col gap-0.5', className)">
    <div
      v-if="heading || $slots.heading"
      :id="id"
      aria-hidden="true"
      class="flex h-7 items-center px-2 text-caption font-medium text-fg-muted"
    >
      <slot name="heading">{{ heading }}</slot>
    </div>
    <div role="group" :aria-labelledby="heading || $slots.heading ? id : undefined">
      <slot />
    </div>
  </div>
</template>
