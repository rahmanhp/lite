<script setup lang="ts">
import { Kanban } from "@/components/ui/kanban";
</script>

<template>
  <Kanban
    v-model:cards="cards"
    :columns="[
      { id: 'todo', title: 'To do' },
      { id: 'doing', title: 'In progress', tone: 'blue', limit: 2 },
    ]"
  />
</template>
