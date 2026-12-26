<script setup lang="ts">
import { ReactionBar } from "@/components/ui/reaction-bar";
import { dataDemo as c } from "@/content/data-demo";

const { empty = false } = defineProps<{
  empty?: boolean;
}>();
</script>

<template>
  <ReactionBar :default-value="empty ? [] : c.reactions.map((item) => ({ ...item, mine: 'mine' in item, people: [...item.people] }))" />
</template>
