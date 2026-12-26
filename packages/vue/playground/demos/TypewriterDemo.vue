<script setup lang="ts">
import { Typewriter } from "@/components/ui/typewriter";
import { effectsDemo as c } from "@/content/effects-demo";
import { cn } from "@/lib/cn";
import Again from "./Again.vue";
import { BIG } from "./live-effects";

const { once = false } = defineProps<{
  once?: boolean;
}>();
</script>

<template>
  <Again v-if="once">
    <p class="font-mono text-body text-fg">
      <Typewriter :words="[...c.typewriter.once]" :loop="false" :speed="45" />
    </p>
  </Again>
  <p v-else :class="cn(BIG, 'text-center text-fg')">
    {{ c.typewriter.before }}<br />
    <Typewriter :words="[...c.typewriter.words]" class="text-link" />
  </p>
</template>
