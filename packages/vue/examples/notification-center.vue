<script setup lang="ts">
import { NotificationCenter } from "@/components/ui/notification-center";
</script>

<template>
  <NotificationCenter
    :items="[{ id: '1', title: 'Ayu left a comment', time: '5 min ago', unread: true }]"
    @select="open"
    @mark-all-read="markAll"
  />
</template>
