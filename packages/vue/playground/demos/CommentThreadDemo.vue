<script setup lang="ts">
import { ref, shallowRef } from "vue";
import { CommentThread, type ThreadComment } from "@/components/ui/comment-thread";
import type { Reaction } from "@/components/ui/reaction-bar";
import { dataDemo as c } from "@/content/data-demo";
import { ME } from "./people";

const { settled = false } = defineProps<{
  settled?: boolean;
}>();

const comments = shallowRef<ThreadComment[]>(
  c.comments.list.map((item) => ({
    ...item,
    reactions: "reactions" in item ? item.reactions.map((one) => ({ ...one, people: [...one.people] })) : undefined,
  })),
);
const resolved = ref(settled);
const change = (id: string, next: Partial<ThreadComment>) =>
  (comments.value = comments.value.map((item) => (item.id === id ? { ...item, ...next } : item)));

function onCommentThreadEdit(id: string, text: string) {
  change(id, { text, edited: true });
}

function onCommentThreadReact(id: string, reactions: Reaction[]) {
  change(id, { reactions });
}
</script>

<template>
  <CommentThread
    v-model:resolved="resolved"
    class="max-w-120"
    :quote="c.comments.quote"
    :comments="settled ? comments.slice(0, 2) : comments"
    :me="ME"
    :people="[...c.people]"
    @reply="comments = [...comments, { id: `mine-${comments.length}`, author: ME, text: $event, time: c.comments.now, mine: true }]"
    @edit="onCommentThreadEdit"
    @delete="comments = comments.filter((item) => item.id !== $event)"
    @react="onCommentThreadReact"
  />
</template>
