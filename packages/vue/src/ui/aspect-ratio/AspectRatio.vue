<script setup lang="ts">
import { AspectRatio } from "reka-ui";

/** Figma `Web / Aspect Ratio`: keeps media at a ratio such as 16 / 9, 4 / 3 or 1. */
</script>

<template>
  <AspectRatio data-slot="aspect-ratio">
    <slot />
  </AspectRatio>
</template>
