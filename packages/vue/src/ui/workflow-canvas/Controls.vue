<script setup lang="ts">
import { FrameCornersStrokeIcon, MinusStrokeIcon, PlusStrokeIcon } from "@liteds/icons-vue";
import { Panel, PanelPosition, useVueFlow } from "@vue-flow/core";
import { IconButton } from "../icon-button";
import { calm, FIT, LABELS } from "./workflow-canvas";

const { labels: l } = defineProps<{
  labels: typeof LABELS;
}>();

const flow = useVueFlow();
const speed = () => ({ duration: calm() ? 0 : 250 });
</script>

<template>
  <Panel :position="PanelPosition.BottomLeft" class="flex rounded-md border border-line bg-bg shadow-sm">
    <IconButton size="sm" :aria-label="l.zoomOut" @click="flow.zoomOut(speed())">
      <MinusStrokeIcon />
    </IconButton>
    <IconButton size="sm" :aria-label="l.zoomIn" @click="flow.zoomIn(speed())">
      <PlusStrokeIcon />
    </IconButton>
    <IconButton size="sm" :aria-label="l.fit" @click="flow.fitView({ ...FIT, ...speed() })">
      <FrameCornersStrokeIcon />
    </IconButton>
  </Panel>
</template>
