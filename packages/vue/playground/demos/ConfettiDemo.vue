<script setup lang="ts">
import { ConfettiStrokeIcon } from "@liteds/icons-vue";
import { ref } from "vue";
import { ConfettiButton } from "@/components/ui/confetti";
import { effectsDemo as c } from "@/content/effects-demo";

const { wide = false } = defineProps<{
  wide?: boolean;
}>();

const done = ref(false);
</script>

<template>
  <ConfettiButton v-if="wide" variant="secondary" :options="{ count: 180, spread: 130 }">{{ c.buttons.rain }}</ConfettiButton>
  <div v-else class="flex flex-col items-center gap-4">
    <ConfettiButton @click="done = true"> <ConfettiStrokeIcon aria-hidden="true" />{{ c.buttons.confetti }}</ConfettiButton>
    <p role="status" class="min-h-5 text-small text-fg-muted">
      <template v-if="done">{{ c.buttons.done }}</template>
    </p>
  </div>
</template>
