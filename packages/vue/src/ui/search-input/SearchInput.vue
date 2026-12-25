<script setup lang="ts">
import { CancelStrokeIcon, MagnifyingStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, useTemplateRef, watchPostEffect } from "vue";
import { cn } from "@/lib/cn";
import { fieldAction, fieldBox, type FieldSize, fieldSizes, fieldText, type InputAttrs, useControlled } from "../input-utils";
import { Kbd } from "../kbd";
import { Spinner } from "../spinner";
import { LABELS } from "./search-input";

/** A search field: Enter searches, Escape or the clear button empties it, and a key can bring people to it. */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ Omit<InputAttrs, "onKeydown" | "size"> {
  class?: HTMLAttributes["class"];
  onKeydown?: (event: KeyboardEvent) => void;
  disabled?: boolean;
  modelValue?: string;
  defaultValue?: string;
  size?: FieldSize;
  /** Turns the icon into a spinner while results load. */
  loading?: boolean;
  /** One key that moves the focus here from anywhere on the page, such as "/". Shown at the end while the field is empty. */
  shortcut?: string;
  labels?: Partial<typeof LABELS>;
}
const {
  class: className,
  onKeydown: onKeyDown,
  disabled,
  modelValue: valueProp,
  defaultValue = "",
  size = "md",
  loading = false,
  shortcut,
  labels,
} = defineProps<Props>();
const emit = defineEmits<{
  "update:modelValue": [value: string];
  /** Called by Enter. */
  search: [value: string];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const value = useControlled(
  () => valueProp,
  defaultValue,
  (next) => emit("update:modelValue", next),
);
const field = useTemplateRef<HTMLInputElement>("field");

watchPostEffect((onCleanup) => {
  if (!shortcut) return;
  const onKey = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key.toLowerCase() !== shortcut.toLowerCase()) return;
    // Someone who is typing somewhere else means the letter, not the shortcut.
    const target = event.target as HTMLElement | null;
    if (target?.closest?.("input, textarea, select, [contenteditable=true]")) return;
    event.preventDefault();
    field.value?.focus();
  };
  document.addEventListener("keydown", onKey);
  onCleanup(() => document.removeEventListener("keydown", onKey));
});

function onInputKeydown(event: KeyboardEvent) {
  onKeyDown?.(event);
  if (event.defaultPrevented || event.isComposing) return;
  if (event.key === "Enter") emit("search", value.value);
  else if (event.key === "Escape" && value.value !== "") {
    // Keep a dialog around the field open: this Escape only empties the search.
    event.preventDefault();
    event.stopPropagation();
    value.value = "";
  }
}

function onButtonClick() {
  value.value = "";
  field.value?.focus();
}
</script>

<template>
  <div data-slot="search-input" :class="cn(fieldBox, fieldSizes[size], 'gap-2 pr-1.5 pl-3', className)">
    <span class="flex shrink-0 text-fg-muted">
      <Spinner v-if="loading" :size="16" :label="l.loading" />
      <MagnifyingStrokeIcon v-else aria-hidden="true" class="size-4" />
    </span>
    <input
      v-model="value"
      ref="field"
      type="search"
      enterkeyhint="search"
      autocomplete="off"
      :aria-keyshortcuts="shortcut"
      @keydown="onInputKeydown"
      :class="cn(fieldText, 'appearance-none [&::-webkit-search-cancel-button]:hidden')"
      :disabled="disabled"
      v-bind="$attrs"
    />
    <button
      v-if="value !== ''"
      type="button"
      :aria-label="l.clear"
      :disabled="disabled"
      @click="onButtonClick"
      :class="cn(fieldAction, 'animate-fade-in')"
    >
      <CancelStrokeIcon aria-hidden="true" />
    </button>
    <Kbd v-else-if="shortcut" aria-hidden="true" class="pointer-coarse:hidden">{{ shortcut }}</Kbd>
  </div>
</template>
