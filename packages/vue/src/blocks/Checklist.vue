<script setup lang="ts">
import { CheckCircleStrokeIcon, ChevronRightStrokeIcon, PlusStrokeIcon } from "@liteds/icons-vue";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

/** Example content: replace it with your own. */
const content = {
  title: "Finish setting up",
  progress: (done: number, total: number) => `${done} of ${total} done`,
  done: "Done",
  items: [
    { title: "Create your account", text: "Done", done: true },
    { title: "Duplicate a Figma kit", text: "Done", done: true },
    { title: "Invite your team", text: "Share a link or send emails", done: false },
    { title: "Publish your library", text: "Make components available to every file", done: false },
  ],
} as const;

const done = content.items.filter((item) => item.done).length;

/** What is done and what is next, with progress at the top and the open steps as links. */
</script>

<template>
  <Card class="w-full max-w-130 gap-5 p-6">
    <div class="flex flex-col gap-3">
      <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
      <Progress :value="(done / content.items.length) * 100" :aria-label="content.progress(done, content.items.length)" class="max-w-60" />
      <p class="text-small text-fg-muted">{{ content.progress(done, content.items.length) }}</p>
    </div>
    <ul class="flex flex-col gap-2">
      <template v-for="item in content.items" :key="item.title">
        <li v-if="item.done" class="flex items-start gap-3 px-3 py-2">
          <CheckCircleStrokeIcon aria-hidden="true" class="mt-0.5 size-4.5 shrink-0 text-success" />
          <div>
            <p class="text-small font-medium">{{ item.title }}</p>
            <p class="text-caption text-fg-muted">{{ content.done }}</p>
          </div>
        </li>
        <li v-else>
          <a href="#" class="flex items-center gap-3 rounded-md border border-line px-3 py-2.5 transition-colors hover:bg-muted">
            <PlusStrokeIcon aria-hidden="true" class="size-4.5 shrink-0 text-fg-muted" />
            <span class="flex-1">
              <span class="block text-small font-medium">{{ item.title }}</span>
              <span class="block text-caption text-fg-muted">{{ item.text }}</span>
            </span>
            <ChevronRightStrokeIcon aria-hidden="true" class="size-4 shrink-0 text-fg-muted" />
          </a>
        </li>
      </template>
    </ul>
  </Card>
</template>
