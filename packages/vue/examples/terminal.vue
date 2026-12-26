<script setup lang="ts">
import { Terminal } from "@/components/ui/terminal";
</script>

<template>
  <Terminal
    title="lite-app"
    :entries="[
      { id: '1', command: 'npm install', output: 'added 214 packages in 6s', exitCode: 0 },
      { id: '2', command: 'npm test', output },
    ]"
  />
</template>
