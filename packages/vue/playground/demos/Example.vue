<script setup lang="ts">
/** A labeled example over the whole width: these components are too big for a row with a label beside it. */

const { label } = defineProps<{
  label: string;
}>();
</script>

<template>
  <div class="flex flex-col gap-3">
    <p class="text-caption text-fg-muted">{{ label }}</p>
    <div class="flex w-full max-w-200 flex-col items-start">
      <slot />
    </div>
  </div>
</template>
