<script setup lang="ts">
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@/components/ui/context-menu";
</script>

<template>
  <ContextMenu>
    <ContextMenuTrigger>…</ContextMenuTrigger>
    <ContextMenuContent>
      <ContextMenuItem @select="rename">Rename</ContextMenuItem>
      <ContextMenuItem tone="danger" @select="remove">Delete</ContextMenuItem>
    </ContextMenuContent>
  </ContextMenu>
</template>
