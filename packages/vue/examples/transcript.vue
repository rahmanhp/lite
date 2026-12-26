<script setup lang="ts">
import { Transcript } from "@/components/ui/transcript";
</script>

<template>
  <Transcript
    :segments="[{ id: '1', speaker: 'Maya', start: 0, end: 4, text: 'Thanks for joining.' }]"
    :time="time"
    @seek="audio.current.currentTime = $event"
  />
</template>
