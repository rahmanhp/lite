<script setup lang="ts">
import { TabsTrigger, type TabsTriggerProps } from "reka-ui";
import { type HTMLAttributes, inject, ref } from "vue";
import { cn } from "@/lib/cn";
import { StyleContext, TRIGGER } from "./tabs";

interface Props extends /* @vue-ignore */ TabsTriggerProps {
  class?: HTMLAttributes["class"];
  value: string | number;
}
const { class: className, value } = defineProps<Props>();

const variant = inject(StyleContext, ref("line"));
</script>

<template>
  <TabsTrigger
    :value="value"
    data-slot="tabs-trigger"
    :class="
      cn(
        'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 text-small font-semibold whitespace-nowrap text-fg-muted transition-colors focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4',
        TRIGGER[variant],
        className,
      )
    "
  >
    <slot />
  </TabsTrigger>
</template>
