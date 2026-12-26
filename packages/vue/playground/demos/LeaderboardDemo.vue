<script setup lang="ts">
import { shallowRef } from "vue";
import { Button } from "@/components/ui/button";
import { Leaderboard, type LeaderboardEntry } from "@/components/ui/leaderboard";
import { dataDemo as c } from "@/content/data-demo";

const { bars = false } = defineProps<{
  bars?: boolean;
}>();

const entries = shallowRef<LeaderboardEntry[]>([...c.leaderboard.entries]);
</script>

<template>
  <Leaderboard v-if="bars" :entries="[...c.leaderboard.shops]" bars :unit="c.leaderboard.unit" class="max-w-104" />
  <div v-else class="flex w-full max-w-104 flex-col items-center gap-4">
    <Leaderboard :entries="entries" :unit="c.leaderboard.unit" />
    <Button
      variant="secondary"
      size="sm"
      @click="entries = entries.map((entry) => (entry.you ? { ...entry, score: entry.score + 150 } : entry))"
    >
      {{ c.leaderboard.add }}
    </Button>
  </div>
</template>
