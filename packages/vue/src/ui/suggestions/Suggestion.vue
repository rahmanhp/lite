<script setup lang="ts">
import { ArrowRightStrokeIcon } from "@liteds/icons-vue";
import { type ButtonHTMLAttributes, computed, type HTMLAttributes, inject } from "vue";
import { cn } from "@/lib/cn";
import { LayoutContext } from "./suggestions";

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ Omit<ButtonHTMLAttributes, "onClick" | "onSelect" | "value"> {
  class?: HTMLAttributes["class"];
  onClick?: (event: MouseEvent) => void;
  /** The prompt to send when it is longer than the text on screen. */
  value?: string;
}
const { class: className, onClick, value } = defineProps<Props>();
const emit = defineEmits<{
  /** Called with the prompt: `value`, or the text of the button. */
  select: [text: string];
}>();

const layout = inject(LayoutContext, undefined);
const list = computed(() => layout?.value === "list");

function onButtonClick(event: MouseEvent) {
  onClick?.(event);
  if (!event.defaultPrevented) emit("select", value ?? (event.currentTarget as HTMLButtonElement).textContent ?? "");
}
</script>

<template>
  <li :class="cn('min-w-0', !list && 'max-w-full')">
    <button
      type="button"
      data-slot="suggestion"
      @click="onButtonClick"
      :class="
        cn(
          'flex cursor-pointer items-center text-left text-small text-fg transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-50',
          list ? 'min-h-10 w-full gap-3 px-1 py-2' : 'min-h-8 max-w-full rounded-full border border-line px-3 py-1',
          className,
        )
      "
      v-bind="$attrs"
    >
      <ArrowRightStrokeIcon v-if="list" aria-hidden="true" class="size-4 shrink-0 text-fg-muted" />
      <slot />
    </button>
  </li>
</template>
