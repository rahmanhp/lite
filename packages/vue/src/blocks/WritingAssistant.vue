<script setup lang="ts">
import { SparkleStrokeIcon } from "@liteds/icons-vue";
import { ref, watchPostEffect } from "vue";
import { Button } from "@/components/ui/button";
import { RichTextEditor, richTextStyles } from "@/components/ui/rich-text-editor";
import { Suggestion, Suggestions } from "@/components/ui/suggestions";
import { TypingIndicator } from "@/components/ui/typing-indicator";
import { cn } from "@/lib/cn";

/** Example content: replace it with your own. */
const content = {
  title: "Invitation to the open day",
  text: "Text",
  start:
    "<p>Hello everyone,</p><p>We would like to take this opportunity to inform you that our studio is going to be opening its doors to visitors on 16 January, from 10:00 until 16:00.</p><p>It would be really very nice if you could come.</p>",
  ask: "Help me with this text",
  /** The example answers with fixed texts. Ask your model here instead. */
  helps: {
    Shorter:
      "<p>Hello everyone,</p><p>Our studio is open to visitors on <strong>16 January, 10:00 to 16:00</strong>.</p><p>Come and see us!</p>",
    Friendlier:
      "<p>Hi all!</p><p>On <strong>16 January</strong> we open the doors of our studio, and we would love to show you around. Drop by any time between 10:00 and 16:00.</p><p>See you there?</p>",
    "Add a list":
      "<p>Hello everyone,</p><p>Our studio is open on <strong>16 January</strong>.</p><ul><li><p>10:00 to 16:00, come when you like</p></li><li><p>Meet the team and try the tools</p></li><li><p>Take a print home</p></li></ul>",
  } as Record<string, string>,
  writing: "Writing",
  suggestion: (help: string) => `Suggestion: ${help.toLowerCase()}`,
  use: "Use this",
  drop: "Keep mine",
  used: "Your text was replaced.",
  undo: "Undo",
};

/** A text with help beside it: the assistant writes a suggestion under it, and nothing changes until people say so. */

const text = ref(content.start);
const before = ref<string | null>(null);
const help = ref<string | null>(null);
const ready = ref(false);

watchPostEffect((onCleanup) => {
  if (!help.value || ready.value) return;
  const timer = setTimeout(() => (ready.value = true), 1200);
  onCleanup(() => clearTimeout(timer));
});

const close = () => {
  help.value = null;
  ready.value = false;
};

function onButtonClick() {
  if (!help.value) return;
  before.value = text.value;
  text.value = content.helps[help.value]!;
  close();
}

function onButtonClick2() {
  if (before.value !== null) text.value = before.value;
  before.value = null;
}
</script>

<template>
  <div class="flex w-full max-w-160 flex-col gap-4">
    <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
    <RichTextEditor v-model="text" :aria-label="content.text" />
    <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
      <p class="flex items-center gap-1.5 text-small text-fg-muted">
        <SparkleStrokeIcon aria-hidden="true" class="size-4 text-link" />
        {{ content.ask }}
      </p>
      <Suggestions :aria-label="content.ask">
        <Suggestion
          v-for="name in Object.keys(content.helps)"
          :key="name"
          class="bg-bg"
          @select="
            () => {
              help = name;
              ready = false;
              before = null;
            }
          "
        >
          {{ name }}
        </Suggestion>
      </Suggestions>
    </div>
    <section v-if="help" :aria-label="content.suggestion(help)" class="rounded-lg border border-line bg-bg">
      <template v-if="ready">
        <p role="status" class="px-4 pt-4 text-caption font-medium text-fg-muted">{{ content.suggestion(help) }}</p>
        <!-- Only show HTML from a model after cleaning it. -->
        <div :class="cn('animate-fade-in p-4', richTextStyles)" v-html="content.helps[help]"></div>
        <div class="flex justify-end gap-2 border-t border-line p-3">
          <Button size="sm" variant="ghost" @click="close">{{ content.drop }}</Button>
          <Button size="sm" @click="onButtonClick">{{ content.use }}</Button>
        </div>
      </template>
      <div v-else class="p-4">
        <TypingIndicator :label="content.writing" />
      </div>
    </section>
    <p v-if="before !== null" role="status" class="flex items-center gap-2 text-small text-fg-muted">
      {{ content.used }}
      <Button size="sm" variant="ghost" @click="onButtonClick2">{{ content.undo }}</Button>
    </p>
  </div>
</template>
