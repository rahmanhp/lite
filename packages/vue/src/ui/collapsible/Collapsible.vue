<script setup lang="ts">
import { CollapsibleRoot, type CollapsibleRootProps } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** Figma `Web / Collapsible`: a text trigger with a chevron, content below with an 8px gap. */

interface Props extends /* @vue-ignore */ CollapsibleRootProps {
  class?: HTMLAttributes["class"];
}
const { class: className } = defineProps<Props>();
</script>

<template>
  <CollapsibleRoot data-slot="collapsible" :class="cn('flex flex-col gap-2', className)">
    <slot />
  </CollapsibleRoot>
</template>
