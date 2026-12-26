<script setup lang="ts">
import { JsonViewer } from "@/components/ui/json-viewer";
import { dataDemo as c } from "@/content/data-demo";
</script>

<template>
  <JsonViewer :value="c.json.value" :title="c.json.title" :default-depth="2" class="max-w-140" />
</template>
