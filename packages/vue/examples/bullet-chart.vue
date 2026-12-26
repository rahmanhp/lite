<script setup lang="ts">
import { BulletChart } from "@/components/ui/bullet-chart";
</script>

<template>
  <BulletChart title="Goals this quarter" :data="[{ label: 'New customers', value: 270, target: 250, max: 300, ranges: [150, 225] }]" />
</template>
