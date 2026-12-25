<script setup lang="ts">
import { BackspaceStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, useId } from "vue";
import { cn } from "@/lib/cn";
import { fill, useControlled } from "../input-utils";
import { KEYS, LABELS } from "./keypad";

/** Big number keys for a PIN or an amount, on a phone, a kiosk or a till. The keys of a real keyboard work as well. */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "onKeydown"> {
  class?: HTMLAttributes["class"];
  ariaLabel?: string;
  onKeydown?: (event: KeyboardEvent) => void;
  modelValue?: string;
  defaultValue?: string;
  /** Digits in a code. Shows a dot for each one and stops there. Without it, any number can be typed. */
  length?: number;
  /** The code was wrong: the dots turn red and shake. Empty the value to try again. */
  invalid?: boolean;
  disabled?: boolean;
  /** Adds a decimal point in the free corner, for amounts. */
  decimal?: boolean;
  /** Your own key in the free corner, such as a fingerprint button. */
  extraKey?: string;
  labels?: Partial<typeof LABELS>;
}
const {
  class: className,
  ariaLabel,
  onKeydown: onKeyDown,
  modelValue: valueProp,
  defaultValue = "",
  length,
  invalid = false,
  disabled = false,
  decimal = false,
  extraKey,
  labels,
} = defineProps<Props>();
const emit = defineEmits<{
  "update:modelValue": [value: string];
  /** Called when the last digit of a code is in. */
  complete: [value: string];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const id = useId();
const value = useControlled(
  () => valueProp,
  defaultValue,
  (next) => emit("update:modelValue", next),
);
const add = (key: string) => {
  if (disabled || (length !== undefined && value.value.length >= length)) return;
  if (key === "." && (value.value === "" || value.value.includes("."))) return;
  // An amount has no zeros in front; a code can.
  const next = length === undefined && value.value === "0" && key !== "." ? key : value.value + key;
  value.value = next;
  if (length !== undefined && next.length === length) emit("complete", next);
};
const remove = () => {
  if (!disabled && value.value !== "") value.value = value.value.slice(0, -1);
};
const key =
  "flex h-14 cursor-pointer touch-manipulation items-center justify-center rounded-full text-h3 font-regular text-fg tabular-nums transition select-none hover:bg-muted active:scale-95 active:bg-line disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-6";

function onDivKeydown(event: KeyboardEvent) {
  onKeyDown?.(event);
  if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
  if (/^\d$/.test(event.key)) add(event.key);
  else if (decimal && (event.key === "." || event.key === ",")) add(".");
  else if (event.key === "Backspace") remove();
  else return;
  event.preventDefault();
}
</script>

<template>
  <div
    role="group"
    data-slot="keypad"
    :aria-label="ariaLabel ?? l.keypad"
    @keydown="onDivKeydown"
    :class="cn('flex w-64 max-w-full flex-col gap-5', className)"
  >
    <div v-if="length !== undefined" :class="cn('flex h-4 items-center justify-center gap-3.5', invalid && 'animate-shake')">
      <span :id="`${id}-status`" role="status" class="sr-only">{{ fill(l.entered, { count: value.length, length }) }}</span>
      <span
        v-for="(_, i) in length"
        :key="i"
        aria-hidden="true"
        :class="
          cn(
            'size-3 rounded-full border transition duration-(--duration-spring-snappy) ease-spring-snappy',
            invalid ? 'border-danger' : i < value.length ? 'border-primary' : 'border-line-strong',
            i < value.length && (invalid ? 'scale-110 bg-danger' : 'scale-110 bg-primary'),
          )
        "
      ></span>
    </div>
    <div class="grid grid-cols-3 gap-x-4 gap-y-2">
      <button v-for="digit in KEYS" :key="digit" type="button" :disabled="disabled" @click="add(digit)" :class="key">{{ digit }}</button>
      <button v-if="decimal" type="button" :aria-label="l.point" :disabled="disabled" @click="add('.')" :class="key">.</button>
      <span v-else class="flex items-center justify-center">
        <slot name="extraKey">{{ extraKey }}</slot>
      </span>
      <button type="button" :disabled="disabled" @click="add('0')" :class="key">0</button>
      <button type="button" :aria-label="l.delete" :disabled="disabled || value === ''" @click="remove" :class="key">
        <BackspaceStrokeIcon aria-hidden="true" />
      </button>
    </div>
  </div>
</template>
