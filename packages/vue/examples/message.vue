<script setup lang="ts">
import { Message } from "@/components/ui/message";
import { MessageActions } from "@/components/ui/message-actions";
</script>

<template>
  <Message from="user">What should I do first?</Message>
  <Message :status="isWriting ? 'writing' : 'done'">
    <template #actions><MessageActions :text="reply" /></template>
    <template #default>{{ reply }}</template>
  </Message>
</template>
