<script setup lang="ts">
import { BlurFade } from "@/components/ui/blur-fade";
import { effectsDemo as c } from "@/content/effects-demo";
import Again from "./Again.vue";
</script>

<template>
  <Again>
    <div class="grid w-full max-w-160 gap-4 sm:grid-cols-3">
      <BlurFade v-for="({ title, text }, i) in c.fade.items" :key="title" :delay="i * 120">
        <div class="flex h-full flex-col gap-1 rounded-lg border border-line bg-bg p-5 text-left">
          <p class="text-h6 text-fg">{{ title }}</p>
          <p class="text-small text-fg-muted">{{ text }}</p>
        </div>
      </BlurFade>
    </div>
  </Again>
</template>
