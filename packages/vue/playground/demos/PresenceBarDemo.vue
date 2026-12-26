<script setup lang="ts">
import { ref } from "vue";
import { PresenceBar } from "@/components/ui/presence-bar";
import { dataDemo as c } from "@/content/data-demo";

const following = ref<string | null>(null);
</script>

<template>
  <PresenceBar :people="[...c.presence]" :max="4" :following="following" @follow="following = $event" />
</template>
