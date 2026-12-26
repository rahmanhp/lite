<script setup lang="ts">
import { ref } from "vue";
import { type Theme, ThemeToggle } from "@/components/ui/theme-toggle";

/** Shows one theme without touching the site. */

const { value } = defineProps<{
  value: Theme;
}>();

const theme = ref<"dark" | "light" | "system">(value);
</script>

<template>
  <ThemeToggle v-model="theme" variant="segmented" />
</template>
