<script setup lang="ts">
import { Countdown } from "@/components/ui/countdown";
</script>

<template>
  <Countdown to="2027-03-14T09:00:00+07:00" @end="refresh" />
  <Countdown :to="expiresAt" variant="inline" :units="['minutes', 'seconds']" />
</template>
