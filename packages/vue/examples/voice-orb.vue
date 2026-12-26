<script setup lang="ts">
import { VoiceOrb } from "@/components/ui/voice-orb";
</script>

<template>
  <VoiceOrb status="listening" :stream="microphone" size="lg" show-label />
</template>
