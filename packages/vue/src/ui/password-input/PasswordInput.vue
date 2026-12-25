<script setup lang="ts">
import { CheckStrokeIcon, CircleStrokeIcon, EyeSlashStrokeIcon, EyeStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, ref, useId } from "vue";
import { cn } from "@/lib/cn";
import { fieldAction, fieldBox, type FieldSize, fieldSizes, fieldText, type InputAttrs, useControlled } from "../input-utils";
import { LABELS, type PasswordRule, TONES } from "./password-input";

/** A password field with a button to show the text, a Caps Lock note, and rules with a strength bar when you set them. */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ Omit<InputAttrs, "onBlur" | "onKeyup" | "autocomplete" | "disabled" | "size" | "value" | "type"> {
  class?: HTMLAttributes["class"];
  ariaDescribedby?: string;
  onBlur?: (event: FocusEvent) => void;
  onKeyup?: (event: KeyboardEvent) => void;
  autocomplete?: string;
  disabled?: boolean;
  modelValue?: string;
  defaultValue?: string;
  size?: FieldSize;
  /** For a new password: what it needs, as a list that ticks off while people type, with a strength bar. */
  rules?: PasswordRule[];
  labels?: Partial<typeof LABELS>;
}
const {
  class: className,
  ariaDescribedby: describedBy,
  onBlur,
  onKeyup: onKeyUp,
  autocomplete: autoComplete,
  modelValue: valueProp,
  defaultValue = "",
  size = "md",
  disabled,
  rules,
  labels,
} = defineProps<Props>();
const emit = defineEmits<{
  "update:modelValue": [value: string];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const id = useId();
const value = useControlled(
  () => valueProp,
  defaultValue,
  (next) => emit("update:modelValue", next),
);
const shown = ref(false);
const caps = ref(false);
const met = computed(() => (rules ?? []).map((rule) => new RegExp(rule.pattern, "u").test(value.value)));
const count = computed(() => met.value.filter(Boolean).length);
// 0 to 4 bars: none while empty, all of them only when every rule is met.
const bars = computed(() => (value.value === "" || !rules ? 0 : Math.max(1, Math.floor((count.value / rules.length) * 4))));

function onInputKeyup(event: KeyboardEvent) {
  onKeyUp?.(event);
  caps.value = event.getModifierState?.("CapsLock") ?? false;
}

function onInputBlur(event: FocusEvent) {
  onBlur?.(event);
  caps.value = false;
}
</script>

<template>
  <div data-slot="password-input" :class="cn('flex w-full flex-col gap-2', className)">
    <div :class="cn(fieldBox, fieldSizes[size])">
      <input
        v-model="value"
        :type="shown ? 'text' : 'password'"
        :autocomplete="autoComplete ?? (rules ? 'new-password' : 'current-password')"
        autocapitalize="none"
        autocorrect="off"
        :spellcheck="false"
        @keyup="onInputKeyup"
        @blur="onInputBlur"
        :aria-describedby="[describedBy, rules && `${id}-rules`].filter(Boolean).join(' ') || undefined"
        :class="cn(fieldText, 'pl-3')"
        :disabled="disabled"
        v-bind="$attrs"
      />
      <button
        type="button"
        :aria-label="shown ? l.hide : l.show"
        :disabled="disabled"
        @click="shown = !shown"
        :class="cn(fieldAction, 'mx-1.5')"
      >
        <EyeSlashStrokeIcon v-if="shown" aria-hidden="true" />
        <EyeStrokeIcon v-else aria-hidden="true" />
      </button>
    </div>
    <p role="status" class="text-caption text-warning empty:hidden">{{ caps ? l.capsLock : "" }}</p>
    <template v-if="rules">
      <div class="flex items-center gap-3">
        <div
          role="meter"
          :aria-label="l.strength"
          :aria-valuemin="0"
          :aria-valuemax="4"
          :aria-valuenow="bars"
          :aria-valuetext="bars ? l.levels[bars - 1] : undefined"
          class="flex flex-1 gap-1"
        >
          <span v-for="bar in [1, 2, 3, 4]" :key="bar" class="h-1 flex-1 overflow-hidden rounded-full bg-muted">
            <span
              :class="
                cn(
                  'block h-full origin-left rounded-full transition duration-(--duration-slower)',
                  bar <= bars ? 'scale-x-100' : 'scale-x-0',
                  TONES[Math.max(bars, 1) - 1],
                )
              "
            ></span>
          </span>
        </div>
        <span v-if="bars > 0" aria-hidden="true" class="text-caption text-fg-muted">{{ l.levels[bars - 1] }}</span>
      </div>
      <ul :id="`${id}-rules`" role="list" class="flex flex-col gap-1">
        <li
          v-for="(rule, i) in rules"
          :key="rule.label"
          :class="cn('flex items-center gap-1.5 text-caption transition-colors', met[i] ? 'text-fg' : 'text-fg-muted')"
        >
          <CheckStrokeIcon v-if="met[i]" aria-hidden="true" class="size-3.5 shrink-0 animate-spring-in text-success" />
          <CircleStrokeIcon v-else aria-hidden="true" class="size-3.5 shrink-0" />
          {{ rule.label }}
          <span class="sr-only">, {{ met[i] ? l.met : l.notMet }}</span>
        </li>
      </ul>
    </template>
  </div>
</template>
