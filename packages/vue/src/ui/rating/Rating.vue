<script setup lang="ts">
import { computed, type HTMLAttributes, ref, useId } from "vue";
import { cn } from "@/lib/cn";
import { fill, useControlled } from "../input-utils";
import { ICONS, LABELS, SIZES } from "./rating";

/** A score from 1 to 5. To give one it is a group of radio buttons; `readOnly` shows an average as a picture. */

interface Props extends /* @vue-ignore */ HTMLAttributes {
  class?: HTMLAttributes["class"];
  ariaLabel?: string;
  ariaLabelledby?: string;
  /** 0 means no rating yet. With `readOnly`, parts of a star show too, such as 4.3. */
  modelValue?: number;
  defaultValue?: number;
  max?: number;
  size?: keyof typeof SIZES;
  icon?: keyof typeof ICONS;
  /** Shows a score instead of asking for one. */
  readOnly?: boolean;
  disabled?: boolean;
  /** Name of the form field. */
  name?: string;
  labels?: Partial<typeof LABELS>;
}
const {
  class: className,
  ariaLabel,
  ariaLabelledby: labelledBy,
  modelValue: valueProp,
  defaultValue = 0,
  max = 5,
  size = "md",
  icon = "star",
  readOnly = false,
  disabled = false,
  name,
  labels,
} = defineProps<Props>();
const emit = defineEmits<{
  /** Called with 0 when people press the rating they already gave. */
  "update:modelValue": [value: number];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const id = useId();
const value = useControlled(
  () => valueProp,
  defaultValue,
  (next) => emit("update:modelValue", next),
);
const hover = ref(0);
const Icon = computed(() => ICONS[icon]);
const tone = computed(() => (icon === "star" ? "text-(--liteds-amber-400)" : "text-danger"));
const items = computed(() => Array.from({ length: max }, (_, i) => i + 1));
const text = computed(() => fill(l.value.value, { value: value.value, max }));

const shown = computed(() => hover.value || value.value);
</script>

<template>
  <div
    v-if="readOnly"
    role="img"
    data-slot="rating"
    :aria-label="ariaLabel ? `${ariaLabel}, ${text}` : text"
    :class="cn('inline-flex gap-0.5', className)"
  >
    <span v-for="n in items" :key="n" :class="cn('relative block', SIZES[size])">
      <component :is="Icon" class="size-full text-line-strong" />
      <span class="absolute inset-y-0 left-0 overflow-hidden" :style="{ width: `${Math.min(1, Math.max(0, value - n + 1)) * 100}%` }">
        <component :is="Icon" :class="cn(SIZES[size], 'max-w-none', tone)" />
      </span>
    </span>
  </div>
  <div
    v-else
    role="radiogroup"
    data-slot="rating"
    :aria-label="labelledBy ? undefined : (ariaLabel ?? l.rating)"
    :aria-labelledby="labelledBy"
    :aria-disabled="disabled || undefined"
    @pointerleave="hover = 0"
    :class="cn('inline-flex', disabled && 'opacity-50', className)"
  >
    <label
      v-for="n in items"
      :key="n"
      @pointerenter="
        (event) => {
          if (event.pointerType === 'mouse' && !disabled) hover = n;
        }
      "
      :class="
        cn(
          'flex rounded-sm p-0.5 transition-transform active:scale-90 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-ring',
          disabled ? 'cursor-not-allowed' : 'cursor-pointer',
          size === 'sm' && 'p-1',
        )
      "
    >
      <!-- A press on the rating that is already given takes it back. -->
      <input
        type="radio"
        :name="name ?? `${id}-rating`"
        :value="n"
        :checked="value === n"
        :disabled="disabled"
        :aria-label="fill(l.item, { value: n, max })"
        @change="value = n"
        @click="
          (event) => {
            if (value === n && event.detail > 0) {
              value = 0;
              hover = 0;
            }
          }
        "
        class="sr-only"
      />
      <!-- A new key plays the little spring again when the rating is given. -->
      <component
        :key="value === n ? 'on' : 'off'"
        :is="Icon"
        aria-hidden="true"
        :class="cn(SIZES[size], 'transition-colors', n <= shown ? tone : 'text-line-strong', value === n && 'animate-spring-in')"
      />
    </label>
  </div>
</template>
