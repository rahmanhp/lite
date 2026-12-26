<script setup lang="ts">
import { StackTrace } from "@/components/ui/stack-trace";
</script>

<template>
  <StackTrace :stack="error.stack" :excerpt="{ start: 7, line: 9, code }" @open="openInEditor($event.file, $event.line)" />
</template>
