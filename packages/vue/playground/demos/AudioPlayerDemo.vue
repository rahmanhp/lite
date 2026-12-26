<script setup lang="ts">
import { AudioPlayer } from "@/components/ui/audio-player";
import { dataDemo as c } from "@/content/data-demo";

const { kind = "bar" } = defineProps<{
  kind?: "bar" | "compact" | "wave";
}>();
</script>

<template>
  <AudioPlayer
    v-if="kind === 'compact'"
    size="compact"
    :src="c.audio.src"
    :title="c.audio.message"
    :peaks="[...c.audio.peaks].filter((_, i) => i % 2 === 0)"
    class="max-w-80"
  />
  <AudioPlayer
    v-else
    :src="c.audio.src"
    :title="c.audio.title"
    :artist="c.audio.artist"
    :peaks="kind === 'wave' ? [...c.audio.peaks] : undefined"
    class="max-w-104"
  />
</template>
