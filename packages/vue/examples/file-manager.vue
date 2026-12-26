<script setup lang="ts">
import { FileManager } from "@/components/ui/file-manager";
</script>

<template>
  <FileManager
    :files="[
      { id: 'brand', name: 'Brand', kind: 'folder' },
      { id: 'plan', name: 'Launch plan.txt', kind: 'text', size: 18400, parent: 'brand' },
    ]"
    @open="open"
    @rename="rename"
    @move="move"
    @delete="remove"
  />
</template>
