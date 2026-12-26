<script setup lang="ts">
import { type HTMLAttributes, ref } from "vue";
import { Button } from "@/components/ui/button";
import { effectsDemo as c } from "@/content/effects-demo";
import { cn } from "@/lib/cn";

/** Plays an effect that runs once again, by making it new. */

const { class: className } = defineProps<{
  class?: HTMLAttributes["class"];
}>();

const round = ref(0);
</script>

<template>
  <div :class="cn('flex w-full flex-col items-center gap-8', className)">
    <div :key="round" class="contents">
      <slot />
    </div>
    <Button variant="secondary" size="sm" @click="round = round + 1">{{ c.again }}</Button>
  </div>
</template>
