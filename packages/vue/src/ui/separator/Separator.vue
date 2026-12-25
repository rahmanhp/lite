<script setup lang="ts">
import { Separator, type SeparatorProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** Figma `Web / Separator`: a 1px `line`, Horizontal or Vertical. Decorative by default. */

interface Props extends /* @vue-ignore */ SeparatorProps {
  orientation?: "horizontal" | "vertical";
  decorative?: boolean;
  class?: HTMLAttributes["class"];
}
const { orientation = "horizontal", decorative = true, class: className } = defineProps<Props>();
</script>

<template>
  <Separator
    data-slot="separator"
    :orientation="orientation"
    :decorative="decorative"
    :class="
      cn(
        'shrink-0 bg-line data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch',
        className,
      )
    "
  >
    <slot />
  </Separator>
</template>
