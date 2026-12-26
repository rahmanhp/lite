<script setup lang="ts">
import { computed, ref } from "vue";
import { type GeneratedImage, ImageGeneration } from "@/components/ui/image-generation";
import { agentDemo as c } from "@/content/agent-demo";
import { Stack, useRun } from "./live-agents";
import RunButton from "./RunButton.vue";

/** `state` shows one still moment; without it, Run plays the whole way. */

const { state } = defineProps<{
  state?: "error" | "creating";
}>();

const { items, prompt } = c.images;
const chosen = ref<string>();
const run = useRun(26, 26, 200);
const failed = ref(state === "error");
const images = computed<GeneratedImage[]>(() => {
  if (state)
    return [
      state === "creating" ? { ...items[0], status: "creating", progress: 45 } : { ...items[0], status: failed.value ? "error" : "done" },
      state === "creating" ? { ...items[1], status: "waiting", src: undefined } : items[1],
    ];
  return items.map((image, i): GeneratedImage => {
    // Each image starts a little after the one before it.
    const progress = Math.min(100, Math.max(0, (run.value.step - 2 - i * 2) * 6));
    if (progress >= 100 || !run.value.running) return { ...image, status: "done" };
    return { ...image, status: progress > 0 ? "creating" : "waiting", progress, src: progress > 20 ? image.src : undefined };
  });
});
</script>

<template>
  <ImageGeneration v-if="state" class="max-w-100" :images="images" @retry="failed = false" />
  <Stack v-else class="max-w-100">
    <ImageGeneration v-model="chosen" :images="images" :prompt="prompt" @download="undefined" />
    <RunButton :run="run" again />
  </Stack>
</template>
