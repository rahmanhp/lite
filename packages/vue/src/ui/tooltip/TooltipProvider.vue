<script setup lang="ts">
import { TooltipProvider, type TooltipProviderProps } from "reka-ui";

/** Wrap the app (or a section) once; tooltips share its delay. */

interface Props extends /* @vue-ignore */ TooltipProviderProps {
  delayDuration?: number;
}
const { delayDuration = 300 } = defineProps<Props>();
</script>

<template>
  <TooltipProvider :delay-duration="delayDuration">
    <slot />
  </TooltipProvider>
</template>
