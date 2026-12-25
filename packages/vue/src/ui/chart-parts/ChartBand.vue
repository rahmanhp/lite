<script setup lang="ts">
/** The column behind the active band of a bar-like chart. */

const { index, count } = defineProps<{
  index: number | null;
  count: number;
}>();
</script>

<template>
  <div
    v-if="!(index === null)"
    class="absolute inset-y-0 rounded-sm bg-muted"
    :style="{ left: `${(index / count) * 100}%`, width: `${100 / count}%` }"
  ></div>
</template>
