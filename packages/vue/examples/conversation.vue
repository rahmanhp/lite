<script setup lang="ts">
import { Conversation } from "@/components/ui/conversation";
import { Message } from "@/components/ui/message";
</script>

<template>
  <Conversation :key="chat.id" @reach-start="loadOlder">
    <template #empty><Welcome /></template>
    <Message v-for="message in messages" :key="message.id" :from="message.from">{{ message.text }}</Message>
  </Conversation>
</template>
