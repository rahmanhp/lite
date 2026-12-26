<script setup lang="ts">
import { elementOf } from "@/lib/focus";
import { TrashStrokeIcon } from "@liteds/icons-vue";
import { type ComponentPublicInstance, ref, shallowRef, useTemplateRef } from "vue";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

/** Example content: replace it with your own. */
const content = {
  title: "Memory",
  lead: "What the assistant remembers about you between chats.",
  use: "Use memory",
  useText: "Turn it off to start every chat fresh. Nothing is deleted.",
  list: "Memories",
  memories: [
    { id: 1, text: "Writes in Bahasa Indonesia with the team, in English for the site.", from: "From “Launch week plan”" },
    { id: 2, text: "Prefers short answers with the conclusion first.", from: "From “Survey questions”" },
    { id: 3, text: "Works on the Lite design system.", from: "Added by you" },
  ],
  added: "Added by you",
  forget: (text: string) => `Forget: ${text}`,
  forgotten: "Memory removed.",
  undo: "Undo",
  empty: "Nothing remembered yet.",
  field: "Something to remember",
  placeholder: "Something to remember",
  add: "Add",
} as const;

type Memory = { id: number; text: string; from: string };

/** Everything the assistant remembers, in plain sentences: read it, remove one with Undo, add one, or turn it all off. */

const memories = shallowRef<Memory[]>([...content.memories]);
const before = shallowRef<Memory[] | null>(null);
const draft = ref("");
let next = content.memories.length + 1;
const undo = useTemplateRef<ComponentPublicInstance>("undo");
const field = useTemplateRef<ComponentPublicInstance>("field");

function forget(memory: Memory) {
  before.value = memories.value;
  memories.value = memories.value.filter((other) => other.id !== memory.id);
  // The removed button had the focus: Undo is the next thing people may want.
  requestAnimationFrame(() => elementOf(undo.value)?.focus());
}

function onButtonClick() {
  if (before.value) memories.value = before.value;
  before.value = null;
  elementOf(field.value)?.focus();
}

function onFormSubmit(event: SubmitEvent) {
  event.preventDefault();
  const text = draft.value.trim();
  if (!text) return;
  memories.value = [...memories.value, { id: next, text, from: content.added }];
  next += 1;
  before.value = null;
  draft.value = "";
}
</script>

<template>
  <Card class="w-full max-w-140 gap-5 p-4 sm:p-6">
    <div class="flex flex-col gap-1">
      <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
      <p class="text-small text-fg-muted">{{ content.lead }}</p>
    </div>
    <div class="flex items-center justify-between gap-4 rounded-lg border border-line p-4">
      <div>
        <Label for="memory-use">{{ content.use }}</Label>
        <p id="memory-use-text" class="text-caption text-fg-muted">{{ content.useText }}</p>
      </div>
      <Switch id="memory-use" :default-value="true" aria-describedby="memory-use-text" />
    </div>
    <ul v-if="memories.length > 0" :aria-label="content.list" class="divide-y divide-line">
      <li v-for="memory in memories" :key="memory.id" class="flex items-start justify-between gap-3 py-3">
        <div class="min-w-0">
          <p class="text-small wrap-anywhere">{{ memory.text }}</p>
          <p class="text-caption text-fg-muted">{{ memory.from }}</p>
        </div>
        <IconButton size="sm" :aria-label="content.forget(memory.text)" class="shrink-0 text-fg-muted" @click="forget(memory)">
          <TrashStrokeIcon />
        </IconButton>
      </li>
    </ul>
    <p v-else class="py-6 text-center text-small text-fg-muted">{{ content.empty }}</p>
    <div role="status" class="empty:hidden">
      <div v-if="before" class="flex items-center justify-between gap-3 rounded-md bg-muted py-1.5 pr-1.5 pl-3 text-small">
        {{ content.forgotten }}
        <Button ref="undo" size="sm" variant="ghost" @click="onButtonClick">{{ content.undo }}</Button>
      </div>
    </div>
    <form class="flex gap-2" @submit="onFormSubmit">
      <Input v-model="draft" ref="field" :aria-label="content.field" :placeholder="content.placeholder" class="min-w-0 flex-1" />
      <Button type="submit" variant="secondary">{{ content.add }}</Button>
    </form>
  </Card>
</template>
