<script setup lang="ts">
const { value } = defineProps<{
  value: unknown;
}>();
</script>

<template>
  <span v-if="typeof value === 'string'" class="text-success">{{ JSON.stringify(value) }}</span>
  <span v-else-if="typeof value === 'number'" class="text-link">{{ String(value) }}</span>
  <span v-else-if="typeof value === 'boolean'" class="text-warning">{{ String(value) }}</span>
  <span v-else class="text-fg-muted">{{ value === undefined ? "undefined" : String(value) }}</span>
</template>
