<script setup lang="ts">
import { useTemplateRef, watchPostEffect } from "vue";
import { cn } from "@/lib/cn";
import { fieldText } from "../input-utils";

/** The name of a file as a field: Enter or leaving it saves, Escape puts the old name back. */

const { name, label } = defineProps<{
  name: string;
  label: string;
}>();
const emit = defineEmits<{
  done: [name: string | null];
}>();

const field = useTemplateRef<HTMLInputElement>("field");
let done = false;
watchPostEffect((onCleanup) => {
  // After the menu has closed. The part before the dot is selected, because the end says what kind of file it is.
  const timer = setTimeout(() => {
    field.value?.focus();
    const dot = name.lastIndexOf(".");
    field.value?.setSelectionRange(0, dot > 0 ? dot : name.length);
  });
  onCleanup(() => clearTimeout(timer));
});
const finish = (next: string | null) => {
  if (done) return;
  done = true;
  emit("done", next);
};

function onInputKeydown(event: KeyboardEvent) {
  if (event.isComposing) return;
  if (event.key === "Enter") finish((event.currentTarget as HTMLInputElement).value.trim());
  if (event.key === "Escape") finish(null);
}
</script>

<template>
  <span class="flex h-7 w-full items-center rounded-sm border border-link bg-bg px-1.5 ring-1 ring-link">
    <input
      ref="field"
      :aria-label="label"
      :value="name"
      @blur="finish(($event.target as HTMLInputElement).value.trim())"
      @keydown="onInputKeydown"
      :class="cn(fieldText, 'text-small')"
    />
  </span>
</template>
