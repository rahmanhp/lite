<script setup lang="ts">
import { VideoPlayer } from "@/components/ui/video-player";
import { dataDemo as c } from "@/content/data-demo";
</script>

<template>
  <VideoPlayer
    :src="c.video.src"
    :title="c.video.title"
    :captions="[{ src: c.video.captions, language: 'en', label: c.video.language }]"
    class="max-w-160"
  />
</template>
