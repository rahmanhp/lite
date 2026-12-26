<script setup lang="ts">
import { JsonViewer } from "@/components/ui/json-viewer";
</script>

<template>
  <JsonViewer :value="response" title="response.json" :default-depth="2" />
</template>
