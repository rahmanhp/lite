<script setup lang="ts">
import { MenuStrokeIcon } from "@liteds/icons-vue";
import { computed, h, ref, shallowRef, watchPostEffect } from "vue";
import { Conversation } from "@/components/ui/conversation";
import { ConversationList } from "@/components/ui/conversation-list";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { AssistantMark, Message } from "@/components/ui/message";
import { MessageActions } from "@/components/ui/message-actions";
import { ModelPicker } from "@/components/ui/model-picker";
import { NavDrawer, NavDrawerTrigger } from "@/components/ui/nav-drawer";
import { PromptInput } from "@/components/ui/prompt-input";
import { Suggestion, Suggestions } from "@/components/ui/suggestions";
import { TypingIndicator } from "@/components/ui/typing-indicator";

type Turn = { from: "user" | "assistant"; text: string };

/** Example content: replace it with your own. */
const content = {
  chats: "Conversations",
  open: "Open conversations",
  untitled: "New chat",
  delete: "Delete",
  models: [
    { id: "fast", name: "Fast", description: "Quick answers for daily work" },
    { id: "deep", name: "Deep", description: "Takes longer, thinks further" },
  ],
  welcome: "What are we working on?",
  suggestionsLabel: "Suggestions",
  suggestions: ["Plan a launch week", "Rewrite a paragraph", "Compare two options"],
  thinking: "Thinking",
  reply:
    "Start with the one thing people should remember, then plan each day around it: a teaser, the launch, a closer look, a customer story and a thank-you.",
  now: new Date(2026, 11, 24, 12),
  conversations: [
    { id: "launch", title: "Launch week plan", date: new Date(2026, 11, 24, 9) },
    { id: "names", title: "Names for the new plan", date: new Date(2026, 11, 23, 15) },
    { id: "survey", title: "Survey questions", date: new Date(2026, 11, 20, 11) },
  ],
  turns: {
    launch: [
      { from: "user", text: "We launch on Tuesday. What should I post on Monday?" },
      {
        from: "assistant",
        text: "Post one picture and one line that says what changes for people. Keep the name and the price for Tuesday, so the launch still has news.",
      },
    ],
    names: [
      { from: "user", text: "Give me three names for our team plan." },
      { from: "assistant", text: "Team, Studio and Together. Team is the clearest: people know what it is before they read more." },
    ],
    survey: [
      { from: "user", text: "What should I ask after someone cancels?" },
      {
        from: "assistant",
        text: "Ask one thing: what made you decide today? Leave the field open, and offer four short answers under it.",
      },
    ],
  } as Record<string, Turn[]>,
};

/** A whole chat app: earlier conversations, the open one, and the field to write in. The list is a drawer on narrow screens. */

const chats = shallowRef(content.conversations);
const turns = shallowRef(content.turns);
const open = ref("launch");
const drawer = ref(false);
const draft = ref("");
const model = ref(content.models[0].id);
// The reply being written: how many words are on screen. The example plays it; stream your model here instead.
const reply = shallowRef<{ chat: string; words: number } | null>(null);
let count = 0;
const words = content.reply.split(" ");
const total = words.length;

watchPostEffect((onCleanup) => {
  const now = reply.value;
  if (!now) return;
  const timer = setTimeout(
    () => {
      if (now.words < total) {
        reply.value = { ...now, words: now.words + 1 };
        return;
      }
      turns.value = { ...turns.value, [now.chat]: [...(turns.value[now.chat] ?? []), { from: "assistant", text: content.reply }] };
      reply.value = null;
    },
    now.words === 0 ? 900 : 45,
  );
  onCleanup(() => clearTimeout(timer));
});

const stop = () => {
  if (!reply.value) return;
  if (reply.value.words > 0) {
    const text = words.slice(0, reply.value.words).join(" ");
    turns.value = { ...turns.value, [reply.value.chat]: [...(turns.value[reply.value.chat] ?? []), { from: "assistant", text }] };
  }
  reply.value = null;
};
const show = (id: string) => {
  stop();
  open.value = id;
  drawer.value = false;
};
const send = (text: string) => {
  if (reply.value) return;
  let chat = open.value;
  if (!chats.value.some((item) => item.id === chat)) {
    count += 1;
    chat = `new-${count}`;
    chats.value = [{ id: chat, title: text, date: content.now }, ...chats.value];
    open.value = chat;
  }
  turns.value = { ...turns.value, [chat]: [...(turns.value[chat] ?? []), { from: "user", text }] };
  reply.value = { chat, words: 0 };
  draft.value = "";
};

const current = computed(() => turns.value[open.value] ?? []);
</script>

<template>
  <div class="w-full @container">
    <div class="flex h-140 overflow-hidden rounded-lg border border-line bg-bg">
      <div class="hidden w-55 shrink-0 border-r border-line @sm:block">
        <ConversationList
          :items="chats"
          :now="content.now"
          :model-value="open"
          @update:model-value="show"
          @new="show('')"
          :menu="
            (item) =>
              h(
                DropdownMenuItem,
                {
                  tone: 'danger',
                  onSelect: () => {
                    chats = chats.filter((other) => other.id !== item.id);
                    if (item.id === open) show('');
                  },
                },
                () => [content.delete],
              )
          "
          class="h-full w-full overflow-y-auto"
        />
      </div>
      <div class="flex min-w-0 flex-1 flex-col">
        <header class="flex h-12 shrink-0 items-center gap-2 border-b border-line px-4">
          <NavDrawer v-model:open="drawer" :title="content.chats" :close-when-wide="false">
            <template #trigger>
              <NavDrawerTrigger as-child>
                <IconButton size="sm" :aria-label="content.open" class="-ml-2 @sm:hidden">
                  <MenuStrokeIcon />
                </IconButton>
              </NavDrawerTrigger>
            </template>
            <ConversationList
              :items="chats"
              :now="content.now"
              :model-value="open"
              @update:model-value="show"
              @new="show('')"
              :menu="
                (item) =>
                  h(
                    DropdownMenuItem,
                    {
                      tone: 'danger',
                      onSelect: () => {
                        chats = chats.filter((other) => other.id !== item.id);
                        if (item.id === open) show('');
                      },
                    },
                    () => [content.delete],
                  )
              "
              class="h-full w-full overflow-y-auto"
            />
          </NavDrawer>
          <h2 class="truncate text-small font-semibold">{{ chats.find((item) => item.id === open)?.title ?? content.untitled }}</h2>
        </header>
        <Conversation :key="open" class="flex-1">
          <template #empty>
            <AssistantMark class="size-11" />
            <p class="text-h5 font-semibold">{{ content.welcome }}</p>
            <Suggestions :aria-label="content.suggestionsLabel" class="justify-center">
              <Suggestion v-for="text in content.suggestions" :key="text" @select="send">{{ text }}</Suggestion>
            </Suggestions>
          </template>
          <Message v-for="(turn, i) in current" :key="i" :from="turn.from">
            <template #actions><MessageActions v-if="turn.from === 'assistant'" :text="turn.text" /></template>
            <template #default>{{ turn.text }}</template>
          </Message>
          <Message v-if="reply && reply.chat === open" key="reply" status="writing">
            <TypingIndicator v-if="reply.words === 0" :label="content.thinking" />
            <template v-else>{{ words.slice(0, reply.words).join(" ") }}</template>
          </Message>
        </Conversation>
        <div class="shrink-0 px-4 pb-4">
          <PromptInput
            v-model="draft"
            :status="reply ? 'writing' : 'ready'"
            @send="send(draft.trim())"
            @stop="stop"
            class="mx-auto max-w-160"
          >
            <template #toolbar><ModelPicker v-model="model" :models="content.models" /></template>
          </PromptInput>
        </div>
      </div>
    </div>
  </div>
</template>
