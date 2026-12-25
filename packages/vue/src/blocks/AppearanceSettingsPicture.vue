<script setup lang="ts">
import { cn } from "@/lib/cn";

/** A small window in Light, Dark, or half of each. `inverse` is dark in Light and light in Dark, so the pictures stay the same in both. */

const { theme } = defineProps<{
  theme: string;
}>();
</script>

<template>
  <span aria-hidden="true" class="flex h-16 overflow-hidden rounded-md border border-line">
    <span
      v-for="mode in theme === 'system' ? ['light', 'dark'] : [theme]"
      :key="mode"
      :class="
        cn(
          'flex min-w-0 flex-1 flex-col gap-1.5 p-2',
          mode === 'light' ? 'bg-bg text-fg dark:bg-inverse dark:text-bg' : 'bg-inverse text-bg dark:bg-bg dark:text-fg',
        )
      "
    >
      <span class="h-1.5 w-2/3 rounded-full bg-current"></span>
      <span class="h-1.5 w-full rounded-full bg-current opacity-25"></span>
      <span class="mt-auto h-3 w-6 rounded-sm bg-primary"></span>
    </span>
  </span>
</template>
