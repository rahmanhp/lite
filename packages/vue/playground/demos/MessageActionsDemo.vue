<script setup lang="ts">
import { shallowRef } from "vue";
import { MessageActions, type MessageRating } from "@/components/ui/message-actions";
import { chatDemo as c } from "@/content/chat-demo";

/**
 * Working demos of the AI chat components, for the docs pages and the component preview. They play both sides: a sent
 * message gets a written answer from `chatDemo`, with no network.
 */

const { rating: initial = null, retry = true } = defineProps<{
  rating?: MessageRating;
  retry?: boolean;
}>();

const rating = shallowRef<MessageRating>(initial);
</script>

<template>
  <MessageActions v-model:rating="rating" :text="c.reply" :on-retry="retry ? () => (rating = null) : undefined" />
</template>
