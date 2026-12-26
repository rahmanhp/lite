<script setup lang="ts">
import { ToolCall } from "@/components/ui/tool-call";
</script>

<template>
  <ToolCall name="Search files" status="done" details="3 files found" :input="input" :output="output" />
</template>
