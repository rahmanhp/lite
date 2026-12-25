<script setup lang="ts">
import { GaugeStrokeIcon } from "@liteds/icons-vue";
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../dropdown-menu";
import { IconButton } from "../icon-button";
import { fill } from "../input-utils";
import { type Media, type MediaLabels, RATES } from "./media-controls";

/** How fast it plays, in a menu. */

const {
  media,
  labels,
  class: className,
} = defineProps<{
  media: Media;
  labels: MediaLabels;
  class?: HTMLAttributes["class"];
}>();
</script>

<template>
  <DropdownMenu :modal="false">
    <DropdownMenuTrigger as-child>
      <IconButton size="sm" :aria-label="fill(labels.speed, { rate: media.rate })" :class="cn('w-auto min-w-8 px-1.5', className)">
        <GaugeStrokeIcon v-if="media.rate === 1" aria-hidden="true" />
        <span v-else class="text-caption font-semibold tabular-nums">{{ media.rate }}×</span>
      </IconButton>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" side="top" class="min-w-24">
      <DropdownMenuItem
        v-for="rate in RATES"
        :key="rate"
        role="menuitemradio"
        :aria-checked="rate === media.rate"
        @select="media.setRate(rate)"
        :class="cn('tabular-nums', rate === media.rate && 'font-semibold text-link')"
      >
        {{ rate }}×
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
