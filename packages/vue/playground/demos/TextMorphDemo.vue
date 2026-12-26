<script setup lang="ts">
import { ref } from "vue";
import { Button } from "@/components/ui/button";
import { TextMorph } from "@/components/ui/text-morph";
import { effectsDemo as c } from "@/content/effects-demo";

/** The demos that load a library (Motion, cobe). In a file of their own, so no other page pays for them. */

const { button = false } = defineProps<{
  button?: boolean;
}>();

const step = ref(0);
const next = () => (step.value = (step.value + 1) % 3);
</script>

<template>
  <Button v-if="button" @click="next" class="min-w-24">
    <TextMorph>{{ c.morph[step] }}</TextMorph>
  </Button>
  <div v-else class="flex flex-col items-center gap-6">
    <TextMorph as="p" class="text-display-section-mobile sm:text-display-section-tablet">{{ c.morphLines[step] }}</TextMorph>
    <Button variant="secondary" size="sm" @click="next">{{ c.change }}</Button>
  </div>
</template>
