<script setup lang="ts">
import { CheckStrokeIcon } from "@liteds/icons-vue";
import { type AcceptableValue, SelectItem, SelectItemIndicator, type SelectItemProps, SelectItemText } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { menuItemDisabled } from "../overlay-styles";

/** An option; the chosen one shows a check at the end. */

interface Props extends /* @vue-ignore */ SelectItemProps {
  class?: HTMLAttributes["class"];
  value: AcceptableValue;
}
const { class: className, value } = defineProps<Props>();
</script>

<template>
  <SelectItem
    :value="value"
    data-slot="select-item"
    :class="
      cn(
        'relative flex h-8 cursor-pointer items-center gap-2 rounded-sm pr-8 pl-2 text-small text-fg outline-none select-none data-[highlighted]:bg-muted',
        menuItemDisabled,
        className,
      )
    "
  >
    <SelectItemText>
      <slot />
    </SelectItemText>
    <SelectItemIndicator class="absolute right-2 flex">
      <CheckStrokeIcon aria-hidden="true" class="size-4" />
    </SelectItemIndicator>
  </SelectItem>
</template>
