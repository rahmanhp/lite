<script setup lang="ts">
import { cn } from "@/lib/cn";
import type { LABELS, StackFrame } from "./stack-trace";

/** One call. Calls in your own code are buttons when there is something to open them with. */

const { frame, labels: l, onOpen } = defineProps<{ frame: StackFrame; labels: typeof LABELS; onOpen?: (frame: StackFrame) => void }>();

const row = "flex w-full flex-wrap items-baseline justify-between gap-x-4 px-4 py-1.5 text-left font-mono text-caption";
const place = (frame: StackFrame) => [frame.file, frame.line, frame.column].filter((part) => part !== undefined).join(":");
const press = (frame: StackFrame) =>
  !frame.library && onOpen
    ? {
        type: "button" as const,
        title: l.open(`${frame.file.split("/").pop()}${frame.line ? `:${frame.line}` : ""}`),
        onClick: () => onOpen(frame),
      }
    : {};
</script>

<template>
  <component
    :is="!frame.library && onOpen ? 'button' : 'div'"
    v-bind="press(frame)"
    :class="cn(row, !frame.library && onOpen && 'cursor-pointer transition-colors hover:bg-surface focus-visible:-outline-offset-2')"
  >
    <span :class="cn('wrap-anywhere', frame.library ? 'text-fg-muted' : 'font-medium text-fg')">{{ frame.name ?? l.anonymous }}</span>
    <span :class="cn('wrap-anywhere', !frame.library && onOpen ? 'text-link' : 'text-fg-muted')">{{ place(frame) }}</span>
  </component>
</template>
