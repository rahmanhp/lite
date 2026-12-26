<script setup lang="ts">
import { CheckStrokeIcon, ChevronDownStrokeIcon } from "@liteds/icons-vue";
import {
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItemIndicator,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuTrigger,
  type DropdownMenuTriggerProps,
} from "reka-ui";
import { computed, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { useControlled } from "../input-utils";
import { menuItem, menuItemDisabled, menuPanel } from "../overlay-styles";
import { chip } from "./filter-chips";

/** One filter with several values in a menu. The chip shows the value, or how many are on. */

defineOptions({ inheritAttrs: false });
interface Props extends /* @vue-ignore */ DropdownMenuTriggerProps {
  class?: HTMLAttributes["class"];
  /** What the values are, such as "Status". */
  label: string;
  options: { value: string; label: string }[];
  modelValue?: string[];
  defaultValue?: string[];
}
const { class: className, label, options, modelValue: valueProp, defaultValue = [] } = defineProps<Props>();
const emit = defineEmits<{
  "update:modelValue": [value: string[]];
}>();

const value = useControlled(
  () => valueProp,
  defaultValue,
  (next) => emit("update:modelValue", next),
);
const on = computed(() => options.filter((option) => value.value.includes(option.value)));
</script>

<template>
  <DropdownMenuRoot>
    <DropdownMenuTrigger
      data-slot="filter-chip-menu"
      :class="cn(chip(on.length > 0), 'gap-1.5 pr-2.5 data-[state=open]:border-link', className)"
      v-bind="$attrs"
      >{{ label }}<span v-if="on.length > 0" class="max-w-40 truncate font-regular">{{ on.length === 1 ? on[0]!.label : on.length }}</span>
      <ChevronDownStrokeIcon aria-hidden="true" class="size-3.5!" />
    </DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent align="start" :side-offset="4" :collision-padding="16" :class="menuPanel">
        <!-- The menu stays open, so people can choose more than one. -->
        <DropdownMenuCheckboxItem
          v-for="option in options"
          :key="option.value"
          :model-value="value.includes(option.value)"
          @select="$event.preventDefault()"
          @update:model-value="
            value = options
              .map((other) => other.value)
              .filter((other) => (other === option.value ? $event === true : value.includes(other)))
          "
          :class="cn(menuItem, menuItemDisabled, 'pr-8')"
          >{{ option.label
          }}<DropdownMenuItemIndicator class="absolute right-2 flex">
            <CheckStrokeIcon aria-hidden="true" class="text-fg!" />
          </DropdownMenuItemIndicator>
        </DropdownMenuCheckboxItem>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
