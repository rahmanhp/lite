<script setup lang="ts">
import { SplitterPanel, type SplitterPanelProps } from "reka-ui";

/** Sizes (`default-size`, `min-size`, `max-size`) are percentages of the group: `40` or `"40"`. */
interface Props extends /* @vue-ignore */ Omit<SplitterPanelProps, "defaultSize" | "minSize" | "maxSize"> {
  defaultSize?: number | string;
  minSize?: number | string;
  maxSize?: number | string;
}
const { defaultSize, minSize, maxSize } = defineProps<Props>();

const percent = (size: number | string | undefined) => (size === undefined ? undefined : Number.parseFloat(String(size)));
</script>

<template>
  <SplitterPanel data-slot="resizable-panel" :default-size="percent(defaultSize)" :min-size="percent(minSize)" :max-size="percent(maxSize)">
    <slot />
  </SplitterPanel>
</template>
