<script setup lang="ts">
import { Timeline, TimelineItem } from "@/components/ui/timeline";
import { dataDemo as c } from "@/content/data-demo";
import { COMPANY_ICONS } from "./view";

const { company = false } = defineProps<{
  company?: boolean;
}>();
</script>

<template>
  <Timeline v-if="company" layout="split" class="mx-auto max-w-120">
    <TimelineItem v-for="(item, i) in c.timeline.company" :key="item.title" :title="item.title" :time="item.time" :tone="item.tone">
      <template #icon><component :is="COMPANY_ICONS[i]" /></template>
      {{ item.text }}
    </TimelineItem>
  </Timeline>
  <Timeline v-else class="mx-auto max-w-96">
    <TimelineItem v-for="item in c.timeline.order" :key="item.title" :title="item.title" :time="item.time" :state="item.state">
      {{ item.text }}
    </TimelineItem>
  </Timeline>
</template>
