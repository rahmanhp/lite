<script setup lang="ts">
import { Sparkline } from "@/components/ui/sparkline";
</script>

<template>
  <Sparkline :data="[12, 15, 13, 18, 22]" aria-label="Visitors, up 17% in 7 days" />
</template>
