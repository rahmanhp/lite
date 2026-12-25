<script setup lang="ts">
const { label, value } = defineProps<{
  label: string;
  value: string | object;
}>();
</script>

<template>
  <div class="flex flex-col gap-1">
    <span class="text-caption text-fg-muted">{{ label }}</span>
    <pre class="rounded-md bg-surface px-2.5 py-2 font-mono text-code wrap-anywhere whitespace-pre-wrap text-fg">{{
      typeof value === "string" ? value : JSON.stringify(value, null, 2)
    }}</pre>
  </div>
</template>
