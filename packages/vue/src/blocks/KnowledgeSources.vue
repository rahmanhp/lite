<script setup lang="ts">
import { BookOpenStrokeIcon, FolderStrokeIcon, GlobeStrokeIcon, PlusStrokeIcon } from "@liteds/icons-vue";
import { shallowRef, watchPostEffect } from "vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";

/** Example content: replace it with your own. */
const content = {
  title: "Knowledge",
  lead: "What the assistant can read when it answers.",
  add: "Add source",
  use: (name: string) => `Use ${name}`,
  statuses: { ready: "Up to date", syncing: "Reading", error: "Needs attention" },
  progress: (name: string) => `Reading ${name}`,
  retry: "Sign in again",
  sources: [
    { name: "Company handbook", ready: "42 pages, read today at 8:00", error: "", status: "ready", on: true },
    { name: "Project files", ready: "318 files, read just now", error: "", status: "syncing", on: true },
    {
      name: "Help center",
      ready: "96 articles, read just now",
      error: "The sign-in has expired, so answers may be out of date.",
      status: "error",
      on: true,
    },
  ],
} as const;

const ICONS = [BookOpenStrokeIcon, FolderStrokeIcon, GlobeStrokeIcon];

const TONES = { ready: "success", syncing: "secondary", error: "warning" } as const;

type Status = keyof typeof TONES;

/** The places the assistant reads from, how fresh each one is, what is wrong with it, and a switch to leave it out. */

const status = shallowRef<Status[]>(content.sources.map((source) => source.status));
const done = shallowRef<number[]>(content.sources.map((_, i) => (i === 1 ? 60 : 0)));
// The example reads a little every moment. Use the progress of your own sync instead.
watchPostEffect((onCleanup) => {
  const at = status.value.indexOf("syncing");
  if (at < 0) return;
  const now = done.value;
  const timer = setTimeout(() => {
    if (now[at]! < 100) done.value = now.map((value, i) => (i === at ? value + 10 : value));
    else status.value = status.value.map((value, i) => (i === at ? "ready" : value));
  }, 600);
  onCleanup(() => clearTimeout(timer));
});
</script>

<template>
  <Card class="w-full max-w-160 gap-4 p-4 sm:p-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex flex-col gap-1">
        <h2 class="text-h5 font-semibold">{{ content.title }}</h2>
        <p class="text-small text-fg-muted">{{ content.lead }}</p>
      </div>
      <Button size="sm"> <PlusStrokeIcon aria-hidden="true" />{{ content.add }}</Button>
    </div>
    <ul class="divide-y divide-line">
      <li v-for="(source, i) in content.sources" :key="source.name" class="flex items-start gap-3 py-4">
        <span class="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-fg-muted">
          <component :is="ICONS[i]" aria-hidden="true" class="size-5" />
        </span>
        <div class="flex min-w-0 flex-1 flex-col gap-1.5">
          <p class="flex flex-wrap items-center gap-2 text-small font-medium">
            {{ source.name }}<Badge :variant="TONES[status[i]!]">{{ content.statuses[status[i]!] }}</Badge>
          </p>
          <Progress v-if="status[i] === 'syncing'" :value="done[i]!" :aria-label="content.progress(source.name)" class="my-1 max-w-60" />
          <p v-if="status[i] === 'ready'" class="text-caption text-fg-muted">{{ source.ready }}</p>
          <template v-if="status[i] === 'error'">
            <p class="text-caption text-fg-muted">{{ source.error }}</p>
            <Button
              size="sm"
              variant="secondary"
              class="self-start"
              @click="status = status.map((value, at) => (at === i ? 'syncing' : value))"
              >{{ content.retry }}</Button
            >
          </template>
        </div>
        <Switch :default-value="source.on" :aria-label="content.use(source.name)" class="mt-0.5 shrink-0" />
      </li>
    </ul>
  </Card>
</template>
