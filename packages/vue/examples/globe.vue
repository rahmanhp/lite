<script setup lang="ts">
import { Globe } from "@/components/ui/globe";
</script>

<template>
  <Globe
    aria-label="Offices in Jakarta and Berlin"
    :markers="[{ location: [-6.2, 106.8], size: 0.07 }, { location: [52.5, 13.4] }]"
    :arcs="[{ from: [-6.2, 106.8], to: [52.5, 13.4] }]"
  />
</template>
