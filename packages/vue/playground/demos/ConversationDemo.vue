<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef } from "vue";
import { ContextMeter } from "@/components/ui/context-meter";
import { Conversation } from "@/components/ui/conversation";
import { AssistantMark, Message } from "@/components/ui/message";
import { PromptInput } from "@/components/ui/prompt-input";
import { Suggestion, Suggestions } from "@/components/ui/suggestions";
import { TypingIndicator } from "@/components/ui/typing-indicator";
import { chatDemo as c } from "@/content/chat-demo";
import type { Turn } from "./live-chat";

/** A whole chat: type a message and a reply is written word by word. `empty` starts with the welcome. */

const { empty = false } = defineProps<{
  empty?: boolean;
}>();

const turns = shallowRef<Turn[]>(empty ? [] : c.conversation.messages.map((message, id) => ({ id, ...message })));
const value = ref("");
let replies = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
onBeforeUnmount(() => clearTimeout(timer));
const last = computed(() => turns.value[turns.value.length - 1]);
const writing = computed(() => last.value?.status !== undefined);

const send = (text: string) => {
  const words = c.conversation.replies[replies % c.conversation.replies.length].split(" ");
  replies += 1;
  const id = turns.value.length;
  turns.value = [...turns.value, { id, from: "user", text }, { id: id + 1, from: "assistant", text: "", status: "waiting" }];
  value.value = "";
  const write = (count: number) => {
    const status = count < words.length ? ("writing" as const) : undefined;
    turns.value = turns.value.map((turn) => (turn.id === id + 1 ? { ...turn, text: words.slice(0, count).join(" "), status } : turn));
    if (status) timer = setTimeout(() => write(count + 1), 70);
  };
  timer = setTimeout(() => write(1), 1200);
};
const stop = () => {
  clearTimeout(timer);
  turns.value = turns.value.filter((turn) => turn.text !== "").map((turn) => ({ ...turn, status: undefined }));
};
</script>

<template>
  <div class="flex h-105 w-full max-w-160 flex-col overflow-hidden rounded-xl border border-line bg-bg text-left">
    <Conversation class="h-auto flex-1" :labels="{ conversation: c.conversation.height }">
      <template #empty>
        <div class="flex flex-col items-center gap-3">
          <AssistantMark class="size-11" />
          <p class="text-h5 text-fg">{{ c.conversation.welcome }}</p>
        </div>
        <Suggestions layout="list" :aria-label="c.suggestionsLabel">
          <Suggestion v-for="text in c.suggestions" :key="text" @select="send">{{ text }}</Suggestion>
        </Suggestions>
      </template>
      <template v-for="turn in turns" :key="turn.id">
        <TypingIndicator v-if="turn.status === 'waiting'" :label="c.thinking" />
        <Message v-else :from="turn.from" :status="turn.status ?? 'done'">{{ turn.text }}</Message>
      </template>
    </Conversation>
    <PromptInput v-model="value" :status="writing ? 'writing' : 'ready'" @send="send(value.trim())" @stop="stop" class="gap-0 px-3 pb-3">
      <template #toolbar><ContextMeter :used="64_000" :total="200_000" class="px-2" /></template>
    </PromptInput>
  </div>
</template>
