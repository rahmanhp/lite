<script setup lang="ts">
import { Timeline, TimelineItem } from "@/components/ui/timeline";
</script>

<template>
  <Timeline>
    <TimelineItem title="Packed" time="Mon 15:40">Three items in one box.</TimelineItem>
    <TimelineItem title="On its way" time="Tue 8:05" state="current" />
    <TimelineItem title="Delivered" state="upcoming" />
  </Timeline>
</template>
