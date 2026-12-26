<script setup lang="ts">
import { TestResults } from "@/components/ui/test-results";
</script>

<template>
  <TestResults
    :suites="[
      {
        name: 'src/header.test.tsx',
        tests: [{ id: '1', name: 'changes the theme', status: 'failed', time: 240, error }],
      },
    ]"
    @rerun="rerun"
  />
</template>
