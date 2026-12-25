<script setup lang="ts" generic="Mode extends 'single' | 'range' = 'single'">
import { CalendarStrokeIcon } from "@liteds/icons-vue";
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from "reka-ui";
import { computed, type HTMLAttributes, ref, useId } from "vue";
import { cn } from "@/lib/cn";
import { Calendar, type DateRange } from "../calendar";
import { useControlled } from "../input-utils";
import { defaultFormat, panelClass, triggerClass } from "./date-picker";

/** Figma `Web / Date Picker`: a 36px trigger with a calendar icon that opens a calendar; Single or Range. */

type Value = Mode extends "range" ? DateRange : Date;
const {
  mode = "single",
  modelValue = undefined,
  defaultValue = undefined,
  placeholder,
  format = defaultFormat,
  disabled = false,
  ariaLabel,
  ariaLabelledby: labelledBy,
  class: className,
} = defineProps<{
  mode?: Mode;
  modelValue?: Value;
  defaultValue?: Value;
  /** Shown when nothing is picked. */
  placeholder: string;
  /** Formats the picked value for the trigger; defaults to the reader's locale. */
  format?: (date: Date) => string;
  disabled?: boolean;
  /** Accessible name of the trigger. */
  ariaLabel?: string;
  ariaLabelledby?: string;
  class?: HTMLAttributes["class"];
}>();
const emit = defineEmits<{
  "update:modelValue": [value: Value | undefined];
}>();

const open = ref(false);
const valueId = useId();
const value = useControlled<Date | DateRange | undefined>(
  () => modelValue,
  defaultValue,
  (next) => emit("update:modelValue", next as Value | undefined),
);
const label = computed(() => {
  const now = value.value;
  if (!now) return "";
  if (now instanceof Date) return format(now);
  if (!now.from) return "";
  return now.to ? `${format(now.from)} – ${format(now.to)}` : format(now.from);
});

const onPick = (next: Date | DateRange | undefined) => {
  value.value = next;
  if (mode === "single") open.value = false;
};
</script>

<template>
  <PopoverRoot v-model:open="open">
    <PopoverTrigger
      data-slot="date-picker"
      :aria-labelledby="labelledBy ? `${labelledBy} ${valueId}` : undefined"
      :disabled="disabled"
      :class="cn(triggerClass, className)"
    >
      <CalendarStrokeIcon aria-hidden="true" class="size-4 shrink-0 text-fg-muted" />
      <!-- The name is the field name plus what is shown, so a spoken "click Due date" still matches. -->
      <span v-if="ariaLabel && !labelledBy" class="sr-only">{{ ariaLabel }}, </span>
      <span :id="valueId" class="truncate">
        <template v-if="label">{{ label }}</template>
        <span v-else class="text-fg-muted">{{ placeholder }}</span>
      </span>
    </PopoverTrigger>
    <PopoverPortal>
      <PopoverContent :side-offset="4" align="start" :class="panelClass">
        <Calendar :mode="mode" :model-value="value as never" @update:model-value="onPick" />
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
