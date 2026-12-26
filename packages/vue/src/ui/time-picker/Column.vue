<script setup lang="ts">
import { computed, useId, useTemplateRef, watchPostEffect } from "vue";
import { cn } from "@/lib/cn";

/** One scrolling column of the panel. Tab reaches it once; the arrow keys choose. */

const { label, options, value } = defineProps<{
  label: string;
  options: { value: number; text: string }[];
  value: number | null;
}>();
const emit = defineEmits<{
  pick: [value: number];
}>();

const id = useId();
const list = useTemplateRef<HTMLUListElement>("list");
const at = computed(() => options.findIndex((option) => option.value === value));
watchPostEffect(() => {
  const el = list.value;
  const row = el?.children[at.value] as HTMLElement | undefined;
  // Only the column scrolls, never the page behind it.
  if (el && row) el.scrollTop = row.offsetTop - (el.clientHeight - row.offsetHeight) / 2;
});

function onUlKeydown(event: KeyboardEvent) {
  const last = options.length - 1;
  const next = { ArrowDown: at.value < last ? at.value + 1 : 0, ArrowUp: at.value > 0 ? at.value - 1 : last, Home: 0, End: last }[
    event.key
  ];
  if (next === undefined) return;
  event.preventDefault();
  emit("pick", options[next]!.value);
}
</script>

<template>
  <ul
    ref="list"
    role="listbox"
    :tabindex="0"
    :aria-label="label"
    :aria-activedescendant="at < 0 ? undefined : `${id}-${at}`"
    @keydown="onUlKeydown"
    class="relative h-48 w-14 overflow-y-auto overscroll-contain rounded-sm p-1 [scrollbar-width:none] focus-visible:-outline-offset-2"
  >
    <li
      v-for="(option, i) in options"
      :key="option.value"
      :id="`${id}-${i}`"
      role="option"
      :aria-selected="i === at"
      @click="emit('pick', option.value)"
      :class="
        cn(
          'flex h-8 cursor-pointer items-center justify-center rounded-sm text-small tabular-nums transition-colors select-none',
          i === at ? 'bg-primary text-primary-fg' : 'text-fg hover:bg-muted',
        )
      "
    >
      {{ option.text }}
    </li>
  </ul>
</template>
