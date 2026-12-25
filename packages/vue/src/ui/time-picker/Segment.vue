<script setup lang="ts">
import { ref, useTemplateRef } from "vue";
import { useShown } from "../input-utils";
import { two } from "./time-picker";

/** Two digits that act like one key press: focus selects them and typing replaces them. */

const {
  id,
  label,
  min,
  max,
  value,
  disabled,
  invalid = undefined,
  describedBy,
} = defineProps<{
  id?: string;
  label: string;
  min: number;
  max: number;
  value: number | null;
  disabled: boolean;
  invalid?: boolean | "true" | "false";
  describedBy?: string;
}>();
const emit = defineEmits<{
  change: [value: number | null];
  step: [by: 1 | -1];
  before: [];
  after: [];
}>();

const input = useTemplateRef<HTMLInputElement>("input");
defineExpose({ focus: () => input.value?.focus() });

// The first digit while a second one can still follow ("1" could become 12).
const first = ref<string | null>(null);
const shown = () => first.value ?? (value === null ? "" : two(value));
const settle = useShown(input, shown);
const onType = (raw: string) => {
  settle();
  const digits = raw.replace(/\D/g, "").slice(-2);
  if (digits === "") {
    first.value = null;
    emit("change", null);
    return;
  }
  const number = Number(digits);
  const fits = number >= min && number <= max;
  if (digits.length === 1 && number * 10 <= max) {
    first.value = digits;
    if (fits) emit("change", number);
    return;
  }
  first.value = null;
  emit("change", fits ? number : Math.max(min, Number(digits.slice(-1))));
  emit("after");
};
const onKeyDown = (event: KeyboardEvent) => {
  if (event.key === "ArrowUp") emit("step", 1);
  else if (event.key === "ArrowDown") emit("step", -1);
  else if (event.key === "ArrowLeft") emit("before");
  else if (event.key === "ArrowRight" || event.key === ":") emit("after");
  else if (event.key === "Backspace" && value === null && first.value === null) emit("before");
  else return;
  first.value = null;
  event.preventDefault();
};
</script>

<template>
  <input
    ref="input"
    :id="id"
    role="spinbutton"
    type="text"
    inputmode="numeric"
    autocomplete="off"
    :aria-label="label"
    :aria-valuenow="value ?? undefined"
    :aria-valuemin="min"
    :aria-valuemax="max"
    :aria-invalid="invalid"
    :aria-describedby="describedBy"
    placeholder="--"
    :disabled="disabled"
    :value="shown()"
    @input="onType(($event.target as HTMLInputElement).value)"
    @keydown="onKeyDown"
    @focus="($event.target as HTMLInputElement).select()"
    @blur="first = null"
    class="w-[2.5ch] rounded-sm bg-transparent py-0.5 text-center tabular-nums outline-none selection:bg-primary-subtle selection:text-link placeholder:text-fg-subtle focus-visible:bg-primary-subtle focus-visible:text-link disabled:cursor-not-allowed disabled:text-fg-subtle"
  />
</template>
