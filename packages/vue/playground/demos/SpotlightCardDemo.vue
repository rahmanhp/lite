<script setup lang="ts">
import { CodeStrokeIcon, LightningStrokeIcon, ShieldCheckStrokeIcon } from "@liteds/icons-vue";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { effectsDemo as c } from "@/content/effects-demo";

const icons = [LightningStrokeIcon, ShieldCheckStrokeIcon, CodeStrokeIcon];
</script>

<template>
  <div class="grid w-full max-w-180 gap-4 sm:grid-cols-3">
    <SpotlightCard v-for="({ title, text }, i) in c.spotlight" :key="title" class="text-left">
      <component :is="icons[i]" aria-hidden="true" class="size-6 text-link" />
      <div class="flex flex-col gap-1">
        <p class="text-h6">{{ title }}</p>
        <p class="text-small text-fg-muted">{{ text }}</p>
      </div>
    </SpotlightCard>
  </div>
</template>
