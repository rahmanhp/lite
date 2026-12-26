<script setup lang="ts">
import { CheckStrokeIcon, MagnifyingStrokeIcon } from "@liteds/icons-vue";
import { computed, ref, useId, useTemplateRef } from "vue";
import { cn } from "@/lib/cn";
import { COUNTRIES, type Country, countryNames, flagOf } from "../countries";
import { fieldText, useActiveOption } from "../input-utils";
import { menuItem } from "../overlay-styles";
import { LABELS, NONE, plain } from "./country-picker";

/** The search field and the list inside the panel. Shared by Country Picker and Phone Input. */

const {
  value,
  countries,
  suggested = NONE,
  dial = false,
  locale,
  labels: l,
} = defineProps<{
  value?: string;
  /** Codes to offer, such as the countries you ship to. All of them by default. */
  countries?: string[];
  /** Codes to put first, such as the countries most of your customers live in. */
  suggested?: string[];
  /** Shows the calling codes, and finds a country by them. */
  dial?: boolean;
  locale: string;
  labels: typeof LABELS;
}>();
const emit = defineEmits<{
  pick: [code: string];
}>();

const id = useId();
const list = useTemplateRef<HTMLUListElement>("list");
const query = ref("");
const all = computed(() => {
  const nameOf = countryNames(locale);
  const rows = COUNTRIES.filter(({ code }) => !countries || countries.includes(code)).map((country) => ({
    ...country,
    name: nameOf(country.code),
  }));
  rows.sort((a, b) => a.name.localeCompare(b.name, locale));
  const first = suggested.flatMap((code) => rows.find((row) => row.code === code) ?? []);
  return { first, rest: rows.filter((row) => !first.includes(row)) };
});

const words = computed(() => plain(query.value.trim()));
const matches = (row: Country & { name: string }) => {
  if (words.value === "") return true;
  if (dial && /^\+?\d+$/.test(words.value)) return row.dial.startsWith(words.value.replace("+", ""));
  return plain(row.name).includes(words.value) || row.code.toLowerCase() === words.value;
};
const first = computed(() => all.value.first.filter(matches));
const rows = computed(() => [...first.value, ...all.value.rest.filter(matches)]);
const activeOption = useActiveOption(
  () => rows.value.length,
  (index) => emit("pick", rows.value[index]!.code),
  list,
);

function onInputInput(event: Event) {
  query.value = (event.target as HTMLInputElement).value;
  activeOption.setActive(0);
}
</script>

<template>
  <div class="flex h-10 items-center gap-2 border-b border-line px-3 text-small">
    <MagnifyingStrokeIcon aria-hidden="true" class="size-4 shrink-0 text-fg-muted" />
    <input
      role="combobox"
      aria-expanded="true"
      aria-autocomplete="list"
      :aria-controls="`${id}-list`"
      :aria-activedescendant="activeOption.active.value < 0 ? undefined : `${id}-${rows[activeOption.active.value]!.code}`"
      :aria-label="l.search"
      :placeholder="l.search"
      autocomplete="off"
      :value="query"
      @input="onInputInput"
      @keydown="activeOption.onKeyDown"
      :class="fieldText"
    />
  </div>
  <ul ref="list" :id="`${id}-list`" role="listbox" :aria-label="l.search" class="max-h-60 overflow-y-auto overscroll-contain p-1">
    <li
      v-for="(row, i) in rows"
      :key="row.code"
      :id="`${id}-${row.code}`"
      role="option"
      :aria-selected="row.code === value"
      :data-highlighted="i === activeOption.active.value ? '' : undefined"
      @pointermove="i !== activeOption.active.value && activeOption.setActive(i)"
      @click="emit('pick', row.code)"
      :class="
        cn(
          menuItem,
          i === first.length - 1 &&
            rows.length > first.length &&
            'mb-2.25 after:absolute after:inset-x-0 after:-bottom-1.25 after:h-px after:bg-line',
        )
      "
    >
      <span aria-hidden="true" class="w-5 shrink-0 text-center">{{ flagOf(row.code) }}</span>
      <span class="min-w-0 flex-1 truncate">{{ row.name }}</span>
      <span v-if="dial" class="text-fg-muted tabular-nums">+{{ row.dial }}</span>
      <CheckStrokeIcon v-if="row.code === value" aria-hidden="true" class="text-fg!" />
    </li>
  </ul>
  <p role="status" class="px-3 pb-6 text-center text-small text-fg-muted empty:hidden">{{ rows.length === 0 ? l.empty : "" }}</p>
</template>
