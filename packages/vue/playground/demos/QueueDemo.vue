<script setup lang="ts">
import { shallowRef } from "vue";
import { Button } from "@/components/ui/button";
import { Queue, type QueueItem } from "@/components/ui/queue";
import { agentDemo as c } from "@/content/agent-demo";
import { Stack } from "./live-agents";

const items = shallowRef<QueueItem[]>([...c.queue]);
const remove = (item: QueueItem) => (items.value = items.value.filter((other) => other.id !== item.id));
</script>

<template>
  <Stack>
    <Queue v-model:items="items" @send-now="remove" @edit="remove" />
    <Button v-if="items.length === 0" size="sm" variant="secondary" @click="items = [...c.queue]">{{ c.reset }}</Button>
  </Stack>
</template>
