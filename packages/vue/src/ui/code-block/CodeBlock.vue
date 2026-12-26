<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import CopyButton from "./CopyButton.vue";

/** Figma `Web / Code Block`: an r8 `surface` frame, a 40px header with a Ghost copy button, Lite Mono (Code) body. */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "title"> {
  title?: string;
  class?: HTMLAttributes["class"];
  code: string;
  copyLabel: string;
  /** Announced and shown on the button for a moment after copying. */
  copiedLabel: string;
  /** Set to false when a copy button for the same code sits elsewhere, such as the header of a block frame. */
  copyButton?: boolean;
}
const { title, class: className, code, copyLabel, copiedLabel, copyButton = true } = defineProps<Props>();
</script>

<template>
  <figure data-slot="code-block" :class="cn('relative w-full overflow-hidden rounded-md border border-line bg-surface', className)">
    <figcaption v-if="title" class="flex h-10 items-center justify-between gap-2 border-b border-line px-3">
      <span class="truncate text-caption font-medium text-fg-muted">{{ title }}</span>
      <CopyButton
        v-if="copyButton"
        :text="code"
        :label="copyLabel"
        :copied-label="copiedLabel"
        :class="cn(!title && 'absolute top-2 right-2')"
      />
    </figcaption>
    <template v-if="!title">
      <CopyButton
        v-if="copyButton"
        :text="code"
        :label="copyLabel"
        :copied-label="copiedLabel"
        :class="cn(!title && 'absolute top-2 right-2')"
      />
    </template>
    <!-- Focusable so keyboard users can scroll a long line sideways. -->
    <!-- prettier-ignore -->
    <pre :tabindex="0" :class="cn('overflow-x-auto p-4 focus-visible:-outline-offset-2 font-mono text-code text-fg', !title && copyButton && 'pr-12')"><code><slot>{{ code }}</slot></code></pre>
  </figure>
</template>
