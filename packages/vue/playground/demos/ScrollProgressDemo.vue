<script setup lang="ts">
import { useTemplateRef } from "vue";
import { ScrollProgress, ScrollToTop } from "@/components/ui/scroll-progress";
import { navigationDemo as c } from "@/content/navigation-demo";

const area = useTemplateRef<HTMLDivElement>("area");
</script>

<template>
  <div class="relative w-full max-w-120 overflow-hidden rounded-lg border border-line bg-bg text-left">
    <div
      ref="area"
      role="region"
      :aria-label="c.progress.label"
      :tabindex="0"
      class="relative h-72 overflow-y-auto focus-visible:-outline-offset-2"
    >
      <ScrollProgress :target="area" />
      <div class="flex flex-col gap-4 p-6">
        <p class="text-h4 text-fg">{{ c.progress.title }}</p>
        <p v-for="text in c.progress.paragraphs" :key="text" class="text-body text-fg-muted">{{ text }}</p>
      </div>
    </div>
    <ScrollToTop :target="area" class="absolute right-4 bottom-4" />
  </div>
</template>
