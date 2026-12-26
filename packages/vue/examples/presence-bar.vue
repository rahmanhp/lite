<script setup lang="ts">
import { PresenceBar } from "@/components/ui/presence-bar";
</script>

<template>
  <PresenceBar :people="people" :following="following" @follow="following = $event" />
</template>
