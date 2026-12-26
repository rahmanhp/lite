<script setup lang="ts">
import { TerminalWindowStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, useTemplateRef, watch } from "vue";
import { cn } from "@/lib/cn";
import { CopyButton } from "../code-block";
import { RenderNode } from "../render-node";
import { StatusMark } from "../status-mark";
import { ansi, LABELS, plain, type TerminalEntry } from "./terminal";

/**
 * The commands an agent runs and what they print. It follows new lines while the end is in view, and stays where the
 * reader is after scrolling up. A block cursor blinks while the last command runs.
 */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "title"> {
  class?: HTMLAttributes["class"];
  /** Header text, such as the folder. */
  title?: string;
  entries: TerminalEntry[];
  /** The sign before a command. */
  prompt?: string;
  labels?: Partial<typeof LABELS>;
}
const { class: className, title, entries, prompt = "$", labels } = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
const view = useTemplateRef<HTMLDivElement>("view");
let following = true;
const last = computed(() => entries[entries.length - 1]);
const running = computed(() => last.value !== undefined && last.value.exitCode === undefined);
const text = computed(() => entries.map((entry) => `${prompt} ${entry.command}\n${plain(entry.output ?? "")}`.trimEnd()).join("\n"));

watch(
  text,
  () => {
    if (following && view.value) view.value.scrollTop = view.value.scrollHeight;
  },
  { immediate: true, flush: "post" },
);

function onDivScroll(event: Event) {
  const el = event.currentTarget as HTMLDivElement;
  following = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
}
</script>

<template>
  <section
    data-slot="terminal"
    :aria-label="title ?? l.title"
    :class="cn('flex w-full flex-col overflow-hidden rounded-lg border border-line bg-surface text-left', className)"
  >
    <header class="flex h-10 shrink-0 items-center gap-2 border-b border-line pr-1 pl-3">
      <TerminalWindowStrokeIcon aria-hidden="true" class="size-4 shrink-0 text-fg-muted" />
      <span class="min-w-0 flex-1 truncate text-caption font-medium text-fg">{{ title ?? l.title }}</span>
      <span v-if="last" class="flex shrink-0 items-center gap-1.5 text-caption text-fg-muted">
        <StatusMark :status="running ? 'running' : last.exitCode === 0 ? 'done' : 'error'" class="size-4" />
        <span role="status">{{ running ? l.running : l.done(last.exitCode ?? 0) }}</span>
      </span>
      <CopyButton :text="text" :label="l.copy" :copied-label="l.copied" />
    </header>
    <div
      ref="view"
      role="region"
      :aria-label="l.output"
      :tabindex="0"
      @scroll="onDivScroll"
      class="max-h-80 min-h-0 flex-1 overflow-y-auto p-4 font-mono text-code text-fg focus-visible:-outline-offset-2"
    >
      <div v-for="(entry, i) in entries" :key="entry.id" :class="cn(i > 0 && 'mt-3')">
        <p class="wrap-anywhere whitespace-pre-wrap">
          <span aria-hidden="true" class="text-link select-none">{{ prompt }}</span>
          <span class="font-medium">{{ entry.command }}</span>
        </p>
        <!-- prettier-ignore -->
        <pre v-if="entry.output" class="mt-1 wrap-anywhere whitespace-pre-wrap"><RenderNode :node="ansi(entry.output)" /></pre>
      </div>
      <span v-if="running" aria-hidden="true" class="mt-1 inline-block h-4 w-2 animate-blink bg-fg align-middle"></span>
    </div>
  </section>
</template>
