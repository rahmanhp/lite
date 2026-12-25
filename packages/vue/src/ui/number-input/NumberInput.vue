<script setup lang="ts">
import { MinusStrokeIcon, PlusStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, onBeforeUnmount, ref, useTemplateRef, watch } from "vue";
import { cn } from "@/lib/cn";
import { fieldBox, type FieldSize, fieldSizes, fieldText, type InputAttrs, useControlled, useShown } from "../input-utils";
import { decimals, HOLD_DELAY, HOLD_EVERY, LABELS } from "./number-input";
import StepButton from "./StepButton.vue";

/**
 * A number with buttons to change it one step at a time. Hold a button to keep going; the arrow keys, Page Up, Page
 * Down, Home and End work too. The number is kept between `min` and `max` when the field loses focus.
 */

defineOptions({ inheritAttrs: false });
interface Props
  extends /* @vue-ignore */ Omit<InputAttrs, "onBlur" | "onKeydown" | "disabled" | "readonly" | "min" | "max" | "step" | "size"> {
  class?: HTMLAttributes["class"];
  onBlur?: (event: FocusEvent) => void;
  onKeydown?: (event: KeyboardEvent) => void;
  disabled?: boolean;
  readonly?: boolean;
  modelValue?: number | null;
  defaultValue?: number | null;
  min?: number;
  max?: number;
  /** How much a button or an arrow key adds. Page Up and Page Down add ten steps. */
  step?: number;
  size?: FieldSize;
  /** A unit after the number, such as "kg". */
  suffix?: string;
  labels?: Partial<typeof LABELS>;
}
const {
  class: className,
  onBlur,
  onKeydown: onKeyDown,
  disabled,
  readonly: readOnly,
  modelValue: valueProp,
  defaultValue = null,
  min = -Infinity,
  max = Infinity,
  step = 1,
  size = "md",
  suffix,
  labels,
} = defineProps<Props>();
const emit = defineEmits<{
  /** `null` when the field is empty. */
  "update:modelValue": [value: number | null];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const value = useControlled(
  () => valueProp,
  defaultValue,
  (next) => emit("update:modelValue", next),
);
const draft = ref<string | null>(null);
const field = useTemplateRef<HTMLInputElement>("field");
const shown = () => draft.value ?? String(value.value ?? "");
const settle = useShown(field, shown);
let timer: ReturnType<typeof setTimeout> | undefined;
let latest = value.value;
watch(value, (next) => (latest = next), { flush: "post" });
const release = () => clearTimeout(timer);
onBeforeUnmount(release);

const clamp = (n: number) => Math.min(max, Math.max(min, n));
const commit = (next: number | null) => {
  latest = next;
  draft.value = null;
  if (next !== value.value) value.value = next;
};
const add = (steps: number) => {
  const now = latest;
  // From an empty field, the first step lands on the lowest number (or on 0).
  const next = now === null ? clamp(0) : clamp(now + steps * step);
  const places = Math.max(decimals(step), decimals(now ?? 0));
  const rounded = Number(next.toFixed(places));
  latest = rounded;
  draft.value = null;
  value.value = rounded;
  return rounded;
};
const hold = (steps: number) => {
  release();
  const again = (delay: number) => {
    timer = setTimeout(() => {
      const next = add(steps);
      if (next > min && next < max) again(HOLD_EVERY);
    }, delay);
  };
  add(steps);
  again(HOLD_DELAY);
  window.addEventListener("pointerup", release, { once: true });
  window.addEventListener("pointercancel", release, { once: true });
};

function onInputInput(event: Event) {
  const text = (event.target as HTMLInputElement).value.replace(",", ".");
  settle();
  if (!/^-?\d*\.?\d*$/.test(text)) return;
  draft.value = text;
  const number = text === "" ? null : Number(text);
  if (number === null || (!Number.isNaN(number) && text !== "-" && text !== ".")) value.value = number;
}

function onInputBlur(event: FocusEvent) {
  onBlur?.(event);
  if (draft.value !== null) commit(value.value === null ? null : clamp(value.value));
}

function onInputKeydown(event: KeyboardEvent) {
  onKeyDown?.(event);
  if (event.defaultPrevented || disabled || readOnly) return;
  if (event.key === "ArrowUp") add(1);
  else if (event.key === "ArrowDown") add(-1);
  else if (event.key === "PageUp") add(10);
  else if (event.key === "PageDown") add(-10);
  else if (event.key === "Home" && Number.isFinite(min)) commit(min);
  else if (event.key === "End" && Number.isFinite(max)) commit(max);
  else return;
  event.preventDefault();
}
</script>

<template>
  <div data-slot="number-input" :class="cn(fieldBox, fieldSizes[size], className)">
    <StepButton
      :by="-1"
      :label="l.decrease"
      :size="size"
      :disabled="disabled || readOnly || (value !== null && value <= min)"
      @hold="hold"
      @step="add"
    />
    <input
      ref="field"
      role="spinbutton"
      :inputmode="step % 1 === 0 && min >= 0 ? 'numeric' : 'decimal'"
      autocomplete="off"
      :value="shown()"
      :disabled="disabled"
      :readonly="readOnly"
      :aria-valuenow="value ?? undefined"
      :aria-valuemin="Number.isFinite(min) ? min : undefined"
      :aria-valuemax="Number.isFinite(max) ? max : undefined"
      :aria-valuetext="suffix && value !== null ? `${value} ${suffix}` : undefined"
      @input="onInputInput"
      @blur="onInputBlur"
      @keydown="onInputKeydown"
      :class="cn(fieldText, 'px-2 text-center tabular-nums')"
      v-bind="$attrs"
    />
    <span v-if="suffix" aria-hidden="true" class="shrink-0 pr-3 text-fg-muted">{{ suffix }}</span>
    <StepButton
      :by="1"
      :label="l.increase"
      :size="size"
      :disabled="disabled || readOnly || (value !== null && value >= max)"
      @hold="hold"
      @step="add"
    />
  </div>
</template>
