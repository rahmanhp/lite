<script setup lang="ts">
import { computed, h, ref } from "vue";
import { ActivityFeed } from "@/components/ui/activity-feed";
import { Button } from "@/components/ui/button";
import { dataDemo as c } from "@/content/data-demo";
import { KINDS } from "./people";

const more = ref(0);
const items = computed(() => [
  ...Array.from({ length: more.value }, (_, i) => ({ ...c.activity.next, id: `new-${more.value - i}` })),
  ...c.activity.items,
]);
const entries = computed(() =>
  items.value.map((item) => ({ ...item, icon: KINDS[item.kind], action: [`${item.action} `, item.target && h("strong", item.target)] })),
);
</script>

<template>
  <div class="flex w-full max-w-120 flex-col items-center gap-6">
    <Button variant="secondary" size="sm" @click="more = more + 1">{{ c.activity.add }}</Button>
    <ActivityFeed :items="entries" />
  </div>
</template>
