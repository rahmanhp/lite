<script setup lang="ts">
import { StackTrace } from "@/components/ui/stack-trace";
import { agentDemo as c } from "@/content/agent-demo";
</script>

<template>
  <StackTrace class="max-w-160" :stack="c.stack.text" :excerpt="c.stack.excerpt" @open="undefined" />
</template>
