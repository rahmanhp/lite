<script setup lang="ts">
import { elementOf } from "@/lib/focus";
import { CancelStrokeIcon, SparkleStrokeIcon } from "@liteds/icons-vue";
import { type ComponentPublicInstance, ref, shallowRef, useTemplateRef, watchPostEffect } from "vue";
import { Button } from "@/components/ui/button";
import { Conversation } from "@/components/ui/conversation";
import { IconButton } from "@/components/ui/icon-button";
import { Message } from "@/components/ui/message";
import { PromptInput } from "@/components/ui/prompt-input";
import { Suggestion, Suggestions } from "@/components/ui/suggestions";
import { TypingIndicator } from "@/components/ui/typing-indicator";

/** Example content: replace it with your own. */
const content = {
  title: "Q3 report",
  text: [
    "Revenue grew 12% compared with the second quarter, mostly from teams that moved to the yearly plan.",
    "Support answered faster: the first reply now takes 2 hours, down from 5. The number of questions stayed the same.",
    "Next quarter we focus on the first week after sign-up, where one in three new teams still stops.",
  ],
  open: "Ask about this page",
  panel: "Assistant",
  close: "Close assistant",
  welcome: "Ask about this page",
  suggestionsLabel: "Suggestions",
  suggestions: ["Summarize it", "What needs attention?"],
  thinking: "Reading the page",
  reply: "Revenue is up 12% and support answers faster. The weak spot is the first week: one in three new teams stops there.",
} as const;

/** An assistant beside the page it talks about. It opens on demand and covers the page on narrow screens. */

const open = ref(true);
const draft = ref("");
const turns = shallowRef<{ from: "user" | "assistant"; text: string }[]>([]);
const thinking = ref(false);
const opener = useTemplateRef<ComponentPublicInstance>("opener");
// The example answers after a moment. Call your model here instead.
watchPostEffect((onCleanup) => {
  if (!thinking.value) return;
  const timer = setTimeout(() => {
    turns.value = [...turns.value, { from: "assistant", text: content.reply }];
    thinking.value = false;
  }, 1200);
  onCleanup(() => clearTimeout(timer));
});
const send = (text: string) => {
  if (thinking.value) return;
  turns.value = [...turns.value, { from: "user", text }];
  thinking.value = true;
  draft.value = "";
};

function onIconButtonClick() {
  open.value = false;
  elementOf(opener.value)?.focus();
}
</script>

<template>
  <div class="w-full @container">
    <div class="relative flex h-120 overflow-hidden rounded-lg border border-line bg-bg">
      <article class="flex min-w-0 flex-1 flex-col gap-4 overflow-y-auto p-4 @sm:p-6">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h2 class="text-h4 font-semibold">{{ content.title }}</h2>
          <Button ref="opener" size="sm" variant="secondary" :aria-expanded="open" @click="open = !open">
            <SparkleStrokeIcon aria-hidden="true" />{{ content.open }}</Button
          >
        </div>
        <p v-for="text in content.text" :key="text" class="text-small text-fg-muted">{{ text }}</p>
      </article>
      <aside
        v-if="open"
        :aria-label="content.panel"
        class="absolute inset-0 flex flex-col bg-bg @sm:static @sm:w-75 @sm:shrink-0 @sm:border-l @sm:border-line"
      >
        <div class="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-line pr-2 pl-4">
          <h3 class="text-small font-semibold">{{ content.panel }}</h3>
          <IconButton size="sm" :aria-label="content.close" @click="onIconButtonClick">
            <CancelStrokeIcon />
          </IconButton>
        </div>
        <Conversation class="flex-1">
          <template #empty
            ><p class="text-small font-medium">{{ content.welcome }}</p>
            <Suggestions :aria-label="content.suggestionsLabel" class="justify-center">
              <Suggestion v-for="text in content.suggestions" :key="text" @select="send">{{ text }}</Suggestion>
            </Suggestions></template
          >
          <Message v-for="(turn, i) in turns" :key="i" :from="turn.from">{{ turn.text }}</Message>
          <Message v-if="thinking" key="thinking" status="writing">
            <TypingIndicator :label="content.thinking" />
          </Message>
        </Conversation>
        <div class="shrink-0 p-3 pt-0">
          <PromptInput v-model="draft" :status="thinking ? 'writing' : 'ready'" @send="send(draft.trim())" @stop="thinking = false" />
        </div>
      </aside>
    </div>
  </div>
</template>
