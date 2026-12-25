<script setup lang="ts">
import { CheckStrokeIcon, MagnifyingStrokeIcon } from "@liteds/icons-vue";
import { PopoverAnchor, PopoverContent, PopoverPortal, PopoverRoot } from "reka-ui";
import { computed, type HTMLAttributes, ref } from "vue";
import { cn } from "@/lib/cn";
import { CommandEmpty, CommandItem, CommandList } from "../command";
import { defaultFilter, provideCommand } from "../command/command";
import CommandSearch from "../command/CommandSearch.vue";
import { useControlled } from "../input-utils";
import { menuPanel } from "../overlay-styles";
import type { ComboboxOption } from "./combobox";

/**
 * Figma `Web / Combobox`: a 36px search field that filters a Material/Overlay list as you type (Closed, Open,
 * No results). The chosen option shows a check; picking one fills the field with its label.
 */

const {
  options,
  modelValue,
  defaultValue = "",
  ariaLabel,
  ariaLabelledby,
  placeholder,
  emptyText,
  disabled,
  class: className,
} = defineProps<{
  options: ComboboxOption[];
  modelValue?: string;
  defaultValue?: string;
  /** Accessible name of the search field (use a visible Label with `id` and `aria-labelledby` when you can). */
  ariaLabel?: string;
  ariaLabelledby?: string;
  placeholder?: string;
  /** Shown when nothing matches. */
  emptyText: string;
  disabled?: boolean;
  class?: HTMLAttributes["class"];
}>();
const emit = defineEmits<{
  "update:modelValue": [value: string];
}>();

const value = useControlled(
  () => modelValue,
  defaultValue,
  (next) => emit("update:modelValue", next),
);
const selected = computed(() => options.find((option) => option.value === value.value));
const open = ref(false);
const { query, onKeydown } = provideCommand({
  filter: () => defaultFilter,
  // Opening the list again shows every option, not only the chosen one.
  shouldFilter: () => !selected.value || query.value !== selected.value.label,
});
query.value = selected.value?.label ?? "";

function choose(option: ComboboxOption) {
  value.value = option.value;
  query.value = option.label;
  open.value = false;
}

function onInteractOutside(event: Event) {
  if ((event.target as Element | null)?.closest("[data-slot=combobox]")) event.preventDefault();
}
</script>

<template>
  <div data-slot="combobox" :class="cn('w-full', className)" @keydown="open && onKeydown($event)">
    <PopoverRoot v-model:open="open">
      <PopoverAnchor as-child>
        <div
          :class="
            cn(
              'flex h-9 items-center gap-2 rounded-md border border-line bg-bg px-3 transition-colors hover:border-line-strong has-[input:focus-visible]:border-link has-[input:focus-visible]:ring-1 has-[input:focus-visible]:ring-link',
              disabled && 'pointer-events-none bg-muted',
            )
          "
        >
          <MagnifyingStrokeIcon aria-hidden="true" class="size-4 shrink-0 text-fg-muted" />
          <CommandSearch
            :expanded="open"
            :aria-label="ariaLabelledby ? undefined : ariaLabel"
            :aria-labelledby="ariaLabelledby"
            :placeholder="placeholder"
            :disabled="disabled"
            class="h-full w-full min-w-0 bg-transparent text-small text-fg outline-none placeholder:text-fg-subtle disabled:text-fg-subtle"
            @update:model-value="open = true"
            @focus="open = true"
            @keydown.esc="open = false"
          />
        </div>
      </PopoverAnchor>
      <PopoverPortal>
        <PopoverContent
          :side-offset="4"
          align="start"
          role="presentation"
          :class="cn(menuPanel, 'w-(--reka-popover-trigger-width) min-w-0')"
          @open-auto-focus.prevent
          @close-auto-focus.prevent
          @interact-outside="onInteractOutside"
        >
          <CommandList :label="ariaLabel" class="max-h-60 p-0">
            <CommandEmpty class="px-2 py-6">{{ emptyText }}</CommandEmpty>
            <CommandItem
              v-for="option in options"
              :key="option.value"
              :value="option.label"
              class="justify-between"
              @select="choose(option)"
              >{{ option.label }}<CheckStrokeIcon v-if="option.value === value" aria-hidden="true" class="text-fg!"
            /></CommandItem>
          </CommandList>
        </PopoverContent>
      </PopoverPortal>
    </PopoverRoot>
  </div>
</template>
