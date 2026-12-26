<script setup lang="ts">
import { useTemplateRef } from "vue";
import { AnimatedBeam } from "@/components/ui/animated-beam";

const box = useTemplateRef<HTMLDivElement>("box");
const files = useTemplateRef<HTMLDivElement>("files");
const app = useTemplateRef<HTMLDivElement>("app");
</script>

<template>
  <div ref="box" class="relative flex justify-between">
    <div ref="files" class="relative z-10 …">…</div>
    <div ref="app" class="relative z-10 …">…</div>
    <AnimatedBeam :container="box" :from="files" :to="app" :curve="40" />
  </div>
</template>
