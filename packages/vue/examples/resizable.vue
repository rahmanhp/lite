<script setup lang="ts">
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
</script>

<template>
  <ResizablePanelGroup orientation="horizontal">
    <ResizablePanel default-size="40" min-size="20">…</ResizablePanel>
    <ResizableHandle aria-label="Resize files panel" />
    <ResizablePanel default-size="60" min-size="20">…</ResizablePanel>
  </ResizablePanelGroup>
</template>
