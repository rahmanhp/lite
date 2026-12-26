<script setup lang="ts">
import { CommentThread } from "@/components/ui/comment-thread";

function onCommentThreadReply(text: string, mentioned: string[]) {
  send(text, mentioned);
}
</script>

<template>
  <CommentThread v-model:resolved="resolved" :comments="comments" :me="me" :people="team" @reply="onCommentThreadReply" />
</template>
