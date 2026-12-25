<script setup lang="ts">
import { CheckStrokeIcon, CopyStrokeIcon } from "@liteds/icons-vue";
import { type HTMLAttributes, ref, watchPostEffect } from "vue";
import { cn } from "@/lib/cn";
import { fieldAction } from "../input-utils";

/** A small button that copies a text and shows a check for two seconds. */

const {
  text,
  label,
  done,
  class: className,
} = defineProps<{
  text: string;
  label: string;
  done: string;
  class?: HTMLAttributes["class"];
}>();

const copied = ref(false);
watchPostEffect((onCleanup) => {
  if (!copied.value) return;
  const timer = setTimeout(() => (copied.value = false), 2000);
  onCleanup(() => clearTimeout(timer));
});

function onButtonClick() {
  navigator.clipboard?.writeText(text).then(
    () => (copied.value = true),
    () => undefined,
  );
}
</script>

<template>
  <button type="button" :aria-label="label" @click="onButtonClick" :class="cn(fieldAction, className)">
    <CheckStrokeIcon v-if="copied" aria-hidden="true" class="animate-spring-in text-success" />
    <CopyStrokeIcon v-else aria-hidden="true" />
  </button>
  <span role="status" class="sr-only">{{ copied ? done : "" }}</span>
</template>
