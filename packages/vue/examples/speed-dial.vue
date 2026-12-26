<script setup lang="ts">
import { CameraStrokeIcon, NoteTextStrokeIcon } from "@liteds/icons-vue";
import { h } from "vue";
import { SpeedDial } from "@/components/ui/speed-dial";
</script>

<template>
  <SpeedDial
    aria-label="Create"
    class="fixed right-4 bottom-4"
    :actions="[
      { label: 'New note', icon: h(NoteTextStrokeIcon), onSelect: createNote },
      { label: 'Upload a photo', icon: h(CameraStrokeIcon), onSelect: upload },
    ]"
  />
</template>
