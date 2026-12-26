<script setup lang="ts">
import { MessageActions } from "@/components/ui/message-actions";
</script>

<template>
  <MessageActions v-model:rating="rating" :text="reply.text" @retry="retry" />
</template>
