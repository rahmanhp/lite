<script setup lang="ts">
import { FloatingToolbar, FloatingToolbarButton } from "@/components/ui/floating-toolbar";
</script>

<template>
  <FloatingToolbar @selection-change="text = $event">
    <template #toolbar><FloatingToolbarButton @click="comment(text)">Comment</FloatingToolbarButton></template>
    <article>…</article>
  </FloatingToolbar>
</template>
