<script setup lang="ts">
import { VideoPlayer } from "@/components/ui/video-player";
</script>

<template>
  <VideoPlayer
    src="/tour.mp4"
    title="A tour of the app"
    poster="/tour.jpg"
    :captions="[{ src: '/tour.vtt', language: 'en', label: 'English' }]"
  />
</template>
