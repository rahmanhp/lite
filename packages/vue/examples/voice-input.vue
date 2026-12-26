<script setup lang="ts">
import { VoiceInput } from "@/components/ui/voice-input";

async function start() {
  try {
    stream.value = await navigator.mediaDevices.getUserMedia({ audio: true });
    status.value = "listening";
  } catch {
    status.value = "error";
  }
}
</script>

<template>
  <VoiceInput :status="status" :stream="stream" @start="start" @cancel="cancel" @finish="finish" />
</template>
