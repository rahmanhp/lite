<script setup lang="ts">
import { Particles } from "@/components/ui/particles";
</script>

<template>
  <section class="relative overflow-hidden">
    <Particles :quantity="100" />
    <div class="relative">…</div>
  </section>
</template>
