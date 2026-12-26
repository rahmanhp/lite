<script setup lang="ts">
import { Typewriter } from "@/components/ui/typewriter";
</script>

<template>
  <h1>
    Lite is made for
    <Typewriter :words="['websites.', 'web apps.', 'dashboards.']" />
  </h1>
</template>
