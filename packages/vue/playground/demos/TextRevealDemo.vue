<script setup lang="ts">
import { useTemplateRef } from "vue";
import { TextReveal } from "@/components/ui/text-reveal";
import { effectsDemo as c } from "@/content/effects-demo";
import { cn } from "@/lib/cn";
import Again from "./Again.vue";
import { BIG } from "./live-effects";

const { scroll = false } = defineProps<{
  scroll?: boolean;
}>();

const area = useTemplateRef<HTMLDivElement>("area");
</script>

<template>
  <Again v-if="!scroll">
    <TextReveal :class="cn(BIG, 'max-w-140 text-center')">{{ c.reveal.title }}</TextReveal>
  </Again>
  <div
    v-else
    ref="area"
    role="region"
    :aria-label="c.reveal.label"
    :tabindex="0"
    class="h-80 w-full max-w-140 overflow-y-auto rounded-lg border border-line bg-bg px-6 text-left focus-visible:-outline-offset-2"
  >
    <p class="flex h-64 items-center justify-center text-small text-fg-muted">{{ c.reveal.hint }}</p>
    <TextReveal by="scroll" :target="area" class="text-h2">{{ c.reveal.text }}</TextReveal>
    <div class="h-56"></div>
  </div>
</template>
