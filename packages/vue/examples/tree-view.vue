<script setup lang="ts">
import { TreeView } from "@/components/ui/tree-view";
</script>

<template>
  <TreeView
    aria-label="Project files"
    :items="[{ id: 'src', label: 'src', children: [{ id: 'page', label: 'page.tsx' }] }]"
    :default-expanded="['src']"
    @update:model-value="openFile"
  />
</template>
