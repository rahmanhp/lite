<script setup lang="ts">
import { OrbitingCircles, OrbitRing } from "@/components/ui/orbiting-circles";
</script>

<template>
  <OrbitingCircles role="group" aria-label="What is in Lite">
    <template #center><Logo /></template>
    <OrbitRing :radius="24" :duration="16">…</OrbitRing>
    <OrbitRing :radius="42" :duration="30" reverse>…</OrbitRing>
  </OrbitingCircles>
</template>
