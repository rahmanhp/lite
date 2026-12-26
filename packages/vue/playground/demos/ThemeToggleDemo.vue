<script setup lang="ts">
import { ThemeToggle, useTheme } from "@/components/ui/theme-toggle";
import { THEME_KEY } from "@/lib/theme";

/** The real theme of this site, kept under the same key as the button in the header. */

const { variant = "button", showLabels } = defineProps<{
  variant?: "button" | "segmented";
  showLabels?: boolean;
}>();

const theme = useTheme(THEME_KEY);
</script>

<template>
  <ThemeToggle :variant="variant" :show-labels="showLabels" v-model="theme" />
</template>
