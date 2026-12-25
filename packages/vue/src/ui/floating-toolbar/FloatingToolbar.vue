<script setup lang="ts">
import { ToolbarRoot } from "reka-ui";
import { type ComponentPublicInstance, computed, type HTMLAttributes, shallowRef, useTemplateRef, watchPostEffect } from "vue";
import { cn } from "@/lib/cn";
import { BAR, LABELS } from "./floating-toolbar";

/**
 * Tools that come up over the text people select in `children`. The bar stays inside the text's own width and goes under
 * the selection when there is no room above. Alt + F10 moves to it from the keyboard, Escape puts it away.
 */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "onKeydown"> {
  class?: HTMLAttributes["class"];
  onKeydown?: (event: KeyboardEvent) => void;
  /** The buttons: FloatingToolbarButton and FloatingToolbarSeparator. */
  toolbar?: string;
  labels?: Partial<typeof LABELS>;
}
const { class: className, onKeydown: onKeyDown, toolbar, labels } = defineProps<Props>();
const emit = defineEmits<{
  /** The selected text, and "" when nothing is selected. */
  selectionChange: [text: string];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const root = useTemplateRef<HTMLDivElement>("root");
const content = useTemplateRef<HTMLDivElement>("content");
const bar = useTemplateRef<ComponentPublicInstance>("bar");
const place = shallowRef<{ x: number; y: number; below: boolean } | null>(null);

watchPostEffect((onCleanup) => {
  let last = "";
  const update = () => {
    const selection = document.getSelection();
    const text = selection?.toString() ?? "";
    const range = selection?.rangeCount ? selection.getRangeAt(0) : null;
    const inside = Boolean(range && text.trim() && content.value?.contains(range.commonAncestorContainer));
    if (inside !== (last !== "") || (inside && text !== last)) emit("selectionChange", inside ? text : "");
    last = inside ? text : "";
    if (!inside || !range || !root.value) return (place.value = null);
    const box = range.getBoundingClientRect();
    const home = root.value.getBoundingClientRect();
    const below = box.top < BAR + 8;
    place.value = { x: box.left + box.width / 2 - home.left, y: (below ? box.bottom : box.top) - home.top, below };
  };
  document.addEventListener("selectionchange", update);
  window.addEventListener("resize", update);
  onCleanup(() => {
    document.removeEventListener("selectionchange", update);
    window.removeEventListener("resize", update);
  });
});

// Keeps the bar between the two edges of the text.
watchPostEffect(() => {
  const element: HTMLElement | undefined = bar.value?.$el;
  if (!place.value || !element || !root.value) return;
  const half = element.offsetWidth / 2;
  const width = root.value.offsetWidth;
  element.style.left = `${Math.max(half, Math.min(width - half, place.value.x))}px`;
});

function onDivKeydown(event: KeyboardEvent) {
  onKeyDown?.(event);
  if (!place.value) return;
  if (event.key === "Escape") place.value = null;
  if (event.altKey && event.key === "F10") {
    event.preventDefault();
    (bar.value?.$el as HTMLElement | undefined)?.querySelector("button")?.focus();
  }
}
</script>

<template>
  <div ref="root" data-slot="floating-toolbar" :class="cn('relative', className)" @keydown="onDivKeydown">
    <div ref="content">
      <slot />
    </div>
    <!-- Pressing a button must not take the selection away from the text. -->
    <ToolbarRoot
      v-if="place"
      ref="bar"
      :aria-label="l.toolbar"
      @mousedown="$event.preventDefault()"
      :style="{ left: `${place.x}px`, top: `${place.y}px` }"
      :class="cn('absolute z-20 w-max max-w-full -translate-x-1/2', place.below ? 'mt-2' : '-mt-2 -translate-y-full')"
    >
      <div class="flex animate-pop-in items-center gap-0.5 overflow-x-auto rounded-lg border border-line bg-bg p-1 text-fg shadow-md">
        <slot name="toolbar">{{ toolbar }}</slot>
      </div>
    </ToolbarRoot>
  </div>
</template>
