<script setup lang="ts">
import { computed, type HTMLAttributes, ref, useTemplateRef } from "vue";
import { cn } from "@/lib/cn";
import { fieldBox, type FieldSize, fieldSizes, fieldText, type InputAttrs, useCaret, useControlled, useShown } from "../input-utils";
import { describe } from "./currency-input";

/**
 * An amount of money. The symbol and the separators follow the language, thousands group themselves while people
 * type, and the value is a plain number.
 */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ Omit<InputAttrs, "onBlur" | "name" | "min" | "max" | "size"> {
  class?: HTMLAttributes["class"];
  onBlur?: (event: FocusEvent) => void;
  name?: string;
  modelValue?: number | null;
  defaultValue?: number | null;
  /** Three-letter code, such as "IDR". */
  currency: string;
  /** Decides the separators and where the symbol goes: "id-ID" writes "Rp 1.250.000". */
  locale?: string;
  /** Digits after the separator. By default what the currency uses. */
  decimals?: number;
  min?: number;
  max?: number;
  size?: FieldSize;
}
const {
  class: className,
  onBlur,
  name,
  modelValue: valueProp,
  defaultValue = null,
  currency,
  locale = "en-US",
  decimals,
  min = 0,
  max = Infinity,
  size = "md",
} = defineProps<Props>();
const emit = defineEmits<{
  /** `null` when the field is empty. */
  "update:modelValue": [value: number | null];
}>();

const value = useControlled(
  () => valueProp,
  defaultValue,
  (next) => emit("update:modelValue", next),
);
const draft = ref<string | null>(null);
const field = useTemplateRef<HTMLInputElement>("field");
const style = computed(() => describe(locale, currency, decimals));
const caret = useCaret(field, (char) => /[\d-]/.test(char) || (char === style.value.point && style.value.decimals > 0));
const show = (amount: number, places = style.value.decimals) =>
  new Intl.NumberFormat(locale, { minimumFractionDigits: places, maximumFractionDigits: places }).format(amount);

const shown = () => draft.value ?? (value.value === null ? "" : show(value.value));
const settle = useShown(field, shown);

const onText = (text: string, at: number) => {
  settle();
  const negative = min < 0 && text.trim().startsWith("-");
  // Read the text by the language's own separator; the other one is only grouping.
  const clean = (part: string) =>
    Array.from(part)
      .filter((char) => /\d/.test(char) || (char === style.value.point && style.value.decimals > 0))
      .join("");
  const [whole = "", ...rest] = clean(text).split(style.value.point);
  const integer = whole.replace(/^0+(?=\d)/, "").slice(0, 15);
  const fraction = rest.length > 0 ? rest.join("").slice(0, style.value.decimals) : null;
  if (integer === "" && fraction === null) {
    draft.value = negative ? "-" : "";
    value.value = null;
    return;
  }
  const amount = Number(`${integer || 0}.${fraction || 0}`) * (negative ? -1 : 1);
  const grouped = new Intl.NumberFormat(locale).format(Number(integer || 0));
  draft.value = `${negative ? "-" : ""}${grouped}${fraction === null ? "" : style.value.point + fraction}`;
  value.value = amount;
  const before = clean(text.slice(0, at));
  caret(before.replace(/^0+(?=\d)/, "").length + (negative ? 1 : 0));
};

function onInputBlur(event: FocusEvent) {
  onBlur?.(event);
  draft.value = null;
  if (value.value === null) return;
  const kept = Math.min(max, Math.max(min, value.value));
  if (kept !== value.value) value.value = kept;
}
</script>

<template>
  <div data-slot="currency-input" :class="cn(fieldBox, fieldSizes[size], className)">
    <span v-if="!style.after" aria-hidden="true" :class="cn('shrink-0 text-fg-muted', style.after ? 'pr-3' : 'pl-3')">
      {{ style.symbol }}
    </span>
    <input
      ref="field"
      type="text"
      :inputmode="style.decimals > 0 ? 'decimal' : 'numeric'"
      autocomplete="off"
      :value="shown()"
      :placeholder="show(0)"
      @input="
        onText(
          ($event.target as HTMLInputElement).value,
          ($event.target as HTMLInputElement).selectionStart ?? ($event.target as HTMLInputElement).value.length,
        )
      "
      @blur="onInputBlur"
      :class="cn(fieldText, 'tabular-nums', style.after ? 'pr-2 pl-3 text-right' : 'pr-3 pl-2')"
      v-bind="$attrs"
    />
    <span v-if="style.after" aria-hidden="true" :class="cn('shrink-0 text-fg-muted', style.after ? 'pr-3' : 'pl-3')">
      {{ style.symbol }}
    </span>
    <input v-if="name" type="hidden" :name="name" :value="value ?? ''" />
  </div>
</template>
