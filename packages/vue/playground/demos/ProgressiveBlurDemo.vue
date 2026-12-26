<script setup lang="ts">
import { ProgressiveBlur } from "@/components/ui/progressive-blur";
import { effectsDemo as c } from "@/content/effects-demo";
import { picture, pictures } from "./live-effects";

const { over = "picture" } = defineProps<{
  over?: "picture" | "list";
}>();
</script>

<template>
  <div v-if="over === 'list'" class="relative w-full max-w-72 overflow-hidden rounded-lg border border-line bg-bg">
    <ul
      :aria-label="c.blur.label"
      :tabindex="0"
      class="flex h-64 list-none flex-col overflow-y-auto px-5 pt-3 pb-16 text-left focus-visible:-outline-offset-2"
    >
      <li v-for="name in c.blur.items" :key="name" class="py-1.5 text-h4 text-fg">{{ name }}</li>
    </ul>
    <ProgressiveBlur size="5rem" :strength="12" />
  </div>
  <div v-else class="relative w-full max-w-72 overflow-hidden rounded-xl">
    <component :is='picture(3, "aspect-[4/5] w-full")' /><ProgressiveBlur size="50%" :strength="20" />
    <div
      class="absolute inset-x-0 bottom-0 flex flex-col bg-linear-to-t from-(--liteds-neutral-950)/70 to-transparent p-5 pt-16 text-left text-(--liteds-white)"
    >
      <p class="text-h5">{{ pictures[3].alt }}</p>
      <p class="text-small">{{ c.tilt.text.split(",")[0] }}</p>
    </div>
  </div>
</template>
