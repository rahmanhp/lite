<script setup lang="ts">
import { DiffViewer } from "@/components/ui/diff-viewer";
</script>

<template>
  <DiffViewer name="src/theme.ts" :before="before" :after="after" :status="status" @accept="accept" @reject="reject" />
</template>
