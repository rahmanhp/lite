<script setup lang="ts">
import { CaretUpDownStrokeIcon } from "@liteds/icons-vue";
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger, type PopoverTriggerProps } from "reka-ui";
import { computed, type HTMLAttributes, ref } from "vue";
import { cn } from "@/lib/cn";
import { openPanel } from "@/lib/focus";
import { countryNames, flagOf } from "../countries";
import { type FieldSize, fieldSizes, useControlled } from "../input-utils";
import { floatingPanel } from "../overlay-styles";
import { LABELS } from "./country-picker";
import CountryList from "./CountryList.vue";

/** A country with its flag, chosen from a list that filters as people type. Names come in any language you ask for. */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ PopoverTriggerProps {
  class?: HTMLAttributes["class"];
  ariaLabel?: string;
  name?: string;
  /** Codes to offer, such as the countries you ship to. All of them by default. */
  countries?: string[];
  /** Codes to put first, such as the countries most of your customers live in. */
  suggested?: string[];
  /** Shows the calling codes, and finds a country by them. */
  dial?: boolean;
  /** Two-letter code, such as "ID". Empty when nothing is chosen. */
  modelValue?: string;
  defaultValue?: string;
  /** Language of the country names. */
  locale?: string;
  size?: FieldSize;
  labels?: Partial<typeof LABELS>;
}
const {
  class: className,
  ariaLabel,
  name,
  countries,
  suggested,
  dial,
  modelValue: valueProp,
  defaultValue = "",
  locale = "en",
  size = "md",
  labels,
} = defineProps<Props>();
const emit = defineEmits<{
  "update:modelValue": [code: string];
}>();

const l = computed(() => ({ ...LABELS, ...labels }));
const value = useControlled(
  () => valueProp,
  defaultValue,
  (next) => emit("update:modelValue", next),
);
const open = ref(false);

function onCountryListPick(code: string) {
  value.value = code;
  open.value = false;
}
</script>

<template>
  <PopoverRoot v-model:open="open">
    <PopoverTrigger
      data-slot="country-picker"
      :class="
        cn(
          'flex w-full min-w-0 cursor-pointer items-center gap-2 rounded-md border border-line bg-bg px-3 text-left text-fg transition-colors hover:border-line-strong focus-visible:border-link focus-visible:ring-1 focus-visible:ring-link focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-muted disabled:text-fg-subtle aria-invalid:border-danger data-[state=open]:border-link',
          fieldSizes[size],
          className,
        )
      "
      v-bind="$attrs"
    >
      <span v-if="ariaLabel" class="sr-only">{{ ariaLabel }},</span>
      <template v-if="value">
        <span aria-hidden="true">{{ flagOf(value) }}</span>
        <!-- Browsers and Node can know a country under a slightly different name. -->
        <span class="min-w-0 flex-1 truncate">{{ countryNames(locale)(value) }}</span>
      </template>
      <span v-else class="min-w-0 flex-1 truncate text-fg-muted">{{ l.placeholder }}</span>
      <CaretUpDownStrokeIcon aria-hidden="true" class="size-4 shrink-0 text-fg-muted" />
    </PopoverTrigger>
    <input v-if="name" type="hidden" :name="name" :value="value" />
    <PopoverPortal>
      <PopoverContent
        :aria-label="l.search"
        @open-auto-focus="openPanel($event, { 'aria-label': l.search })"
        align="start"
        :side-offset="4"
        :collision-padding="16"
        :class="cn(floatingPanel, 'w-(--reka-popover-trigger-width) min-w-64 overflow-hidden rounded-md')"
      >
        <CountryList
          :value="value"
          @pick="onCountryListPick"
          :countries="countries"
          :suggested="suggested"
          :dial="dial"
          :locale="locale"
          :labels="l"
        />
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>
