<script setup lang="ts">
import { ChevronDownStrokeIcon } from "@liteds/icons-vue";
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger, type PopoverTriggerProps } from "reka-ui";
import { computed, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { openPanel } from "@/lib/focus";
import { type FieldSize, fieldSizes, useControlled } from "../input-utils";
import { floatingPanel } from "../overlay-styles";
import { LABELS } from "./color-picker";
import ColorPanel from "./ColorPanel.vue";

/** A color, shown as a swatch with its hex code. It opens a panel with an area, a hue slider, a hex field and presets. */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ PopoverTriggerProps {
  class?: HTMLAttributes["class"];
  ariaLabel?: string;
  name?: string;
  defaultValue?: string;
  /** Hex color, such as "#1955ff". */
  modelValue?: string;
  labels?: Partial<typeof LABELS>;
  /** Colors to choose with one press, such as the brand palette. */
  presets?: string[];
  size?: FieldSize;
}
const { class: className, ariaLabel, name, defaultValue = "", modelValue: valueProp, labels, presets, size = "md" } = defineProps<Props>();
const emit = defineEmits<{
  "update:modelValue": [hex: string];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const value = useControlled(
  () => valueProp,
  defaultValue,
  (next) => emit("update:modelValue", next),
);
</script>

<template>
  <PopoverRoot>
    <PopoverTrigger
      data-slot="color-picker"
      :class="
        cn(
          'flex w-full min-w-0 cursor-pointer items-center gap-2 rounded-md border border-line bg-bg px-2.5 text-left text-fg transition-colors hover:border-line-strong focus-visible:border-link focus-visible:ring-1 focus-visible:ring-link focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-muted disabled:text-fg-subtle aria-invalid:border-danger data-[state=open]:border-link',
          fieldSizes[size],
          className,
        )
      "
      v-bind="$attrs"
    >
      <span
        aria-hidden="true"
        :style="value ? { backgroundColor: value } : undefined"
        :class="cn('size-5 shrink-0 rounded-sm border border-fg/15', !value && 'bg-muted')"
      ></span>
      <span v-if="ariaLabel" class="sr-only">{{ ariaLabel }},</span>
      <span :class="cn('min-w-0 flex-1 truncate', value ? 'font-mono' : 'text-fg-muted')">
        {{ value ? value.toUpperCase() : l.placeholder }}
      </span>
      <ChevronDownStrokeIcon aria-hidden="true" class="size-4 shrink-0 text-fg-muted" />
    </PopoverTrigger>
    <input v-if="name" type="hidden" :name="name" :value="value" />
    <PopoverPortal>
      <PopoverContent
        :aria-label="l.panel"
        align="start"
        :side-offset="4"
        :collision-padding="16"
        :class="cn(floatingPanel, 'p-3')"
        @open-auto-focus="openPanel($event, { 'aria-label': l.panel })"
      >
        <ColorPanel :model-value="value || '#1955ff'" @update:model-value="value = $event" :presets="presets" :labels="labels" />
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
