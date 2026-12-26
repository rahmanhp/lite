<script setup lang="ts">
import { BlurFade } from "@/components/ui/blur-fade";
</script>

<template>
  <BlurFade v-for="(feature, i) in features" :key="feature.title" :delay="i * 80">
    <FeatureCard v-bind="feature" />
  </BlurFade>
</template>
