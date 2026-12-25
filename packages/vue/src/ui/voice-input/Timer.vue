<script setup lang="ts">
import { ref, watchPostEffect } from "vue";

const seconds = ref(0);
watchPostEffect((onCleanup) => {
  const start = Date.now();
  const timer = setInterval(() => (seconds.value = Math.floor((Date.now() - start) / 1000)), 250);
  onCleanup(() => clearInterval(timer));
});
</script>

<template>
  <span role="timer" class="shrink-0 text-caption text-fg-muted tabular-nums">
    {{ Math.floor(seconds / 60) }}:{{ String(seconds % 60).padStart(2, "0") }}
  </span>
</template>
