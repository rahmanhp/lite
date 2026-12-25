<script setup lang="ts">
import { SplitterPanel } from "reka-ui";

/** Sizes (`default-size`, `min-size`, `max-size`) are percentages of the group. */
</script>

<template>
  <SplitterPanel data-slot="resizable-panel">
    <slot />
  </SplitterPanel>
</template>
