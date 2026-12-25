<script setup lang="ts">
import { SplitterGroup } from "reka-ui";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";

/** Figma `Web / Resizable`: panels split by a 1px `line` handle with a small grip. */

const { class: className, orientation = "horizontal" } = defineProps<{
  class?: HTMLAttributes["class"];
  /** `horizontal` puts the panels side by side. */
  orientation?: "horizontal" | "vertical";
}>();
</script>

<template>
  <SplitterGroup :direction="orientation" data-slot="resizable-panel-group" :class="cn('size-full', className)">
    <slot />
  </SplitterGroup>
</template>
