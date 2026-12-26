<script setup lang="ts">
import { CopyField } from "@/components/ui/copy-field";
</script>

<template>
  <CopyField aria-label="API key" :value="key" secret />
</template>
