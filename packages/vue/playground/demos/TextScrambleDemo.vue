<script setup lang="ts">
import { ref } from "vue";
import { Button } from "@/components/ui/button";
import { TextScramble } from "@/components/ui/text-scramble";
import { effectsDemo as c } from "@/content/effects-demo";

const { hover = false } = defineProps<{
  hover?: boolean;
}>();

const step = ref(0);
</script>

<template>
  <TextScramble v-if="hover" trigger="hover" class="cursor-default font-mono text-body text-fg">{{ c.scrambleHover }}</TextScramble>
  <div v-else class="flex flex-col items-center gap-6">
    <TextScramble as="p" class="text-center font-mono text-h3 text-fg">{{ c.scramble[step] }}</TextScramble>
    <Button variant="secondary" size="sm" @click="step = (step + 1) % c.scramble.length">{{ c.change }}</Button>
  </div>
</template>
