<script setup lang="ts">
import { LiveCursors } from "@/components/ui/live-cursors";
</script>

<template>
  <LiveCursors :cursors="[{ id: 'ayu', name: 'Ayu Pratama', x: 32, y: 60, color: 'red' }]" @move="channel.send($event)">
    <Board />
  </LiveCursors>
</template>
