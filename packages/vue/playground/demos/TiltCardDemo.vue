<script setup lang="ts">
import { TiltCard } from "@/components/ui/tilt-card";
import { effectsDemo as c } from "@/content/effects-demo";
import { picture } from "./live-effects";

const { max } = defineProps<{
  max?: number;
}>();
</script>

<template>
  <TiltCard :max="max" class="w-64 text-left"
    ><component :is='picture(0, "aspect-[4/3] w-full")' />
    <div class="flex flex-col p-4">
      <p class="text-h6">{{ c.tilt.title }}</p>
      <p class="text-small text-fg-muted">{{ c.tilt.text }}</p>
    </div>
  </TiltCard>
</template>
