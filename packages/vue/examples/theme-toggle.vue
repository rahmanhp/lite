<script setup lang="ts">
import { ThemeToggle, useTheme } from "@/components/ui/theme-toggle";

const theme = useTheme();
</script>

<template>
  <ThemeToggle v-model="theme" />
</template>
