<script setup lang="ts">
import { CancelStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, ref, watch } from "vue";
import { cn } from "@/lib/cn";
import { fill } from "../input-utils";
import { LABELS, POSITIONS } from "./action-bar";

/**
 * What you can do with the selected rows or files. It comes up when something is selected and goes away with the
 * selection, so the page itself never moves.
 */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "onKeydown"> {
  class?: HTMLAttributes["class"];
  onKeydown?: (event: KeyboardEvent) => void;
  /** How many things are selected. The bar shows from 1 on. */
  count: number;
  /** At the bottom of the window, of the nearest `relative` parent, or in the flow. */
  position?: keyof typeof POSITIONS;
  labels?: Partial<typeof LABELS>;
}
const { class: className, onKeydown: onKeyDown, count, position = "fixed", labels } = defineProps<Props>();
const emit = defineEmits<{
  /** Called by the × and by Escape in the bar. */
  clear: [];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const open = computed(() => count > 0);
// While the bar goes away it keeps the last number, not "0 selected".
const last = ref(count);
watch(
  () => count,
  (now) => {
    if (now > 0) last.value = now;
  },
);

function onDivKeydown(event: KeyboardEvent) {
  onKeyDown?.(event);
  if (event.key === "Escape" && !event.defaultPrevented) emit("clear");
}
</script>

<template>
  <div
    data-slot="action-bar"
    role="group"
    :aria-label="l.bar"
    :inert="!open"
    :class="
      cn(
        'flex w-max max-w-[calc(100%-2rem)] items-center gap-1 rounded-lg border border-line bg-bg p-1.5 text-fg shadow-lg transition-[opacity,translate,visibility] duration-(--duration-slow) ease-spring-snappy',
        POSITIONS[position],
        !open && 'invisible translate-y-4 opacity-0',
        className,
      )
    "
    @keydown="onDivKeydown"
  >
    <span role="status" class="px-2.5 text-small font-medium whitespace-nowrap tabular-nums">{{ fill(l.selected, { count: last }) }}</span>
    <span aria-hidden="true" class="h-5 w-px shrink-0 bg-line"></span>
    <div class="flex min-w-0 items-center gap-0.5 overflow-x-auto">
      <slot />
    </div>
    <span aria-hidden="true" class="h-5 w-px shrink-0 bg-line"></span>
    <button
      type="button"
      :aria-label="l.clear"
      @click="emit('clear')"
      class="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-fg-muted transition-colors hover:bg-muted hover:text-fg [&_svg]:size-4"
    >
      <CancelStrokeIcon aria-hidden="true" />
    </button>
  </div>
</template>
