<script setup lang="ts">
import { ChatCircleTextStrokeIcon } from "@liteds/icons-vue";
import { ref, shallowRef } from "vue";
import { Link } from "@/components/ui/link";
import { type PromptFile, PromptInput } from "@/components/ui/prompt-input";
import { Suggestion, Suggestions } from "@/components/ui/suggestions";

/** Example content: replace it with your own. */
const content = {
  title: "Good morning, Ana",
  lead: "Ask a question, or pick up where you left off.",
  suggestionsLabel: "Quick actions",
  suggestions: [
    { label: "Summarize a file", prompt: "Summarize this file in five points: " },
    { label: "Draft an email", prompt: "Draft a short email to " },
    { label: "Plan my week", prompt: "Plan my week around these goals: " },
    { label: "Explain a number", prompt: "Explain why this number changed: " },
  ],
  sent: (text: string) => `Sent: “${text}”`,
  recent: "Recent",
  all: "See all",
  chats: [
    { title: "Launch week plan", text: "Post one picture and one line on Monday.", time: "9:12" },
    { title: "Names for the new plan", text: "Team is the clearest of the three.", time: "Yesterday" },
    { title: "Survey questions", text: "Ask one thing: what made you decide today?", time: "Sunday" },
  ],
} as const;

/** Where a chat starts: the field first, quick actions that fill it, and the last conversations. */

const draft = ref("");
const files = shallowRef<PromptFile[]>([]);
const sent = ref("");

function onPromptInputUpdateModelValue(text: string) {
  draft.value = text;
  sent.value = "";
}

function onPromptInputSend() {
  sent.value = content.sent(draft.value.trim() || files.value.map((file) => file.name).join(", "));
  draft.value = "";
  files.value = [];
}

function onSuggestionSelect(prompt: string) {
  draft.value = prompt;
  sent.value = "";
}
</script>

<template>
  <div class="w-full max-w-160 @container">
    <div class="flex flex-col gap-1 text-center">
      <h2 class="text-h3 font-semibold">{{ content.title }}</h2>
      <p class="text-small text-fg-muted">{{ content.lead }}</p>
    </div>
    <PromptInput
      v-model:files="files"
      class="mt-6"
      :model-value="draft"
      @update:model-value="onPromptInputUpdateModelValue"
      :message="sent"
      @send="onPromptInputSend"
    />
    <Suggestions :aria-label="content.suggestionsLabel" class="mt-3 justify-center">
      <Suggestion
        v-for="suggestion in content.suggestions"
        :key="suggestion.label"
        :value="suggestion.prompt"
        class="bg-bg"
        @select="onSuggestionSelect"
      >
        {{ suggestion.label }}
      </Suggestion>
    </Suggestions>
    <section aria-labelledby="assistant-home-recent" class="mt-10">
      <div class="flex items-center justify-between gap-3">
        <h3 id="assistant-home-recent" class="text-small font-semibold">{{ content.recent }}</h3>
        <Link href="#" class="text-small">{{ content.all }}</Link>
      </div>
      <ul class="mt-3 grid gap-3 @min-[36rem]:grid-cols-3">
        <li v-for="chat in content.chats" :key="chat.title">
          <a href="#" class="flex h-full flex-col gap-2 rounded-lg border border-line bg-bg p-4 transition-colors hover:bg-muted">
            <span class="flex items-center justify-between gap-2 text-caption text-fg-muted">
              <ChatCircleTextStrokeIcon aria-hidden="true" class="size-4" />
              {{ chat.time }}
            </span>
            <span class="text-small font-medium">{{ chat.title }}</span>
            <span class="text-caption text-fg-muted">{{ chat.text }}</span>
          </a>
        </li>
      </ul>
    </section>
  </div>
</template>
