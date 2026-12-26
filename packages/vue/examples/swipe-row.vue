<script setup lang="ts">
import { ArchiveStrokeIcon, TrashStrokeIcon } from "@liteds/icons-vue";
import { h } from "vue";
import { SwipeRow } from "@/components/ui/swipe-row";
</script>

<template>
  <SwipeRow
    :trailing="[
      { label: 'Archive', icon: h(ArchiveStrokeIcon), onSelect: archive },
      { label: 'Delete', icon: h(TrashStrokeIcon), tone: 'danger', onSelect: remove },
    ]"
  >
    <MessageRow />
  </SwipeRow>
</template>
