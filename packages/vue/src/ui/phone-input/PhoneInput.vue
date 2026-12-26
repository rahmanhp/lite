<script setup lang="ts">
import { ChevronDownStrokeIcon } from "@liteds/icons-vue";
import { PopoverAnchor, PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from "reka-ui";
import { computed, type HTMLAttributes, ref, useTemplateRef } from "vue";
import { cn } from "@/lib/cn";
import { openPanel } from "@/lib/focus";
import { countryNames, countryOfNumber, flagOf, getCountry } from "../countries";
import { CountryList } from "../country-picker";
import { fieldBox, type FieldSize, fieldSizes, fieldText, type InputAttrs, useCaret, useControlled, useShown } from "../input-utils";
import { floatingPanel } from "../overlay-styles";
import { format, LABELS, MAX_DIGITS } from "./phone-input";

/**
 * A phone number with a list of calling codes. The digits group themselves while people type, a pasted "+62 812…"
 * picks its country, and the value is always the full number. Check the number itself on the server.
 */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ Omit<InputAttrs, "disabled" | "name" | "size"> {
  class?: HTMLAttributes["class"];
  disabled?: boolean;
  name?: string;
  /** The full number with its calling code and no spaces, such as "+628123456789". Empty when nothing is typed. */
  modelValue?: string;
  defaultValue?: string;
  /** Country to start with while the number is empty. */
  defaultCountry?: string;
  /** Codes to offer. All of them by default. */
  countries?: string[];
  /** Codes to put first in the list. */
  suggested?: string[];
  /** Language of the country names. */
  locale?: string;
  size?: FieldSize;
  labels?: Partial<typeof LABELS>;
}
const {
  class: className,
  disabled,
  name,
  modelValue: valueProp,
  defaultValue = "",
  defaultCountry = "US",
  countries,
  suggested,
  locale = "en",
  size = "md",
  labels,
} = defineProps<Props>();
const emit = defineEmits<{
  "update:modelValue": [value: string];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const value = useControlled(
  () => valueProp,
  defaultValue,
  (next) => emit("update:modelValue", next),
);
const chosen = ref(countryOfNumber(defaultValue || (valueProp ?? ""))?.code ?? defaultCountry);
const open = ref(false);
const field = useTemplateRef<HTMLInputElement>("field");
const settle = useShown(field, () => format(country.value, digits.value));
const caret = useCaret(field, (char) => /\d/.test(char));

// A number from outside can belong to another country than the one that was chosen here.
const dialOf = (code: string) => getCountry(code)?.dial ?? "";
const country = computed(() =>
  value.value && !value.value.startsWith(`+${dialOf(chosen.value)}`) ? (countryOfNumber(value.value)?.code ?? chosen.value) : chosen.value,
);
const dial = computed(() => dialOf(country.value));
const digits = computed(() => value.value.replace(/\D/g, "").slice(dial.value.length));

const write = (code: string, national: string) => {
  const kept = national.slice(0, MAX_DIGITS - dialOf(code).length);
  value.value = kept ? `+${dialOf(code)}${kept}` : "";
};

function onInputInput(event: Event) {
  const text = (event.target as HTMLInputElement).value;
  settle();
  const before = text.slice(0, (event.target as HTMLInputElement).selectionStart ?? text.length).replace(/\D/g, "").length;
  if (text.trim().startsWith("+")) {
    const found = countryOfNumber(text);
    if (!found) return;
    const national = text.replace(/\D/g, "").slice(found.dial.length);
    chosen.value = found.code;
    write(found.code, national);
    caret(national.length);
    return;
  }
  let national = text.replace(/\D/g, "");
  // The 0 people dial inside their own country is not part of the full number (Italy keeps it).
  const zero = national.startsWith("0") && dial.value !== "39";
  if (zero) national = national.replace(/^0+/, "");
  write(country.value, national);
  caret(zero ? before - 1 : before);
}

function onPopoverContentCloseAutoFocus(event: Event) {
  event.preventDefault();
  field.value?.focus();
}

function onCountryListPick(code: string) {
  chosen.value = code;
  write(code, digits.value);
  open.value = false;
}
</script>

<template>
  <PopoverRoot v-model:open="open">
    <PopoverAnchor as-child>
      <div data-slot="phone-input" :class="cn(fieldBox, fieldSizes[size], className)">
        <PopoverTrigger
          :disabled="disabled"
          class="flex h-full shrink-0 cursor-pointer items-center gap-1.5 rounded-l-md border-r border-line pr-2 pl-3 transition-colors hover:bg-muted focus-visible:-outline-offset-2 disabled:pointer-events-none disabled:text-fg-subtle data-[state=open]:bg-muted"
        >
          <span class="sr-only">{{ l.country }}, {{ countryNames(locale)(country) }}</span>
          <span aria-hidden="true">{{ flagOf(country) }}</span>
          <span class="tabular-nums">+{{ dial }}</span>
          <ChevronDownStrokeIcon aria-hidden="true" class="size-3.5 text-fg-muted" />
        </PopoverTrigger>
        <input
          ref="field"
          type="tel"
          inputmode="tel"
          autocomplete="tel-national"
          :value="format(country, digits)"
          :disabled="disabled"
          @input="onInputInput"
          :class="cn(fieldText, 'px-3 tabular-nums')"
          v-bind="$attrs"
        />
        <input v-if="name" type="hidden" :name="name" :value="value" />
      </div>
    </PopoverAnchor>
    <PopoverPortal>
      <!-- After a choice people go on with the number, not with the button. -->
      <PopoverContent
        :aria-label="l.country"
        @open-auto-focus="openPanel($event, { 'aria-label': l.country })"
        align="start"
        :side-offset="4"
        :collision-padding="16"
        @close-auto-focus="onPopoverContentCloseAutoFocus"
        :class="cn(floatingPanel, 'w-(--reka-popover-trigger-width) min-w-72 overflow-hidden rounded-md')"
      >
        <CountryList
          :value="country"
          @pick="onCountryListPick"
          :countries="countries"
          :suggested="suggested"
          dial
          :locale="locale"
          :labels="l"
        />
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
