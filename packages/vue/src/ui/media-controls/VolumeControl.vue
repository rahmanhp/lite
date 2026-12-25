<script setup lang="ts">
import { SpeakerHighStrokeIcon, SpeakerLowStrokeIcon, SpeakerSlashStrokeIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes } from "vue";
import { cn } from "@/lib/cn";
import { IconButton } from "../icon-button";
import type { Media, MediaLabels } from "./media-controls";

/** Mute, with a volume bar next to it where there is a mouse (phones set the volume with their own buttons). */

const {
  media,
  labels,
  onDark,
  class: className,
} = defineProps<{
  media: Media;
  labels: MediaLabels;
  onDark?: boolean;
  class?: HTMLAttributes["class"];
}>();

const level = computed(() => (media.muted ? 0 : media.volume));
const Icon = computed(() =>
  level.value === 0 ? SpeakerSlashStrokeIcon : level.value < 0.5 ? SpeakerLowStrokeIcon : SpeakerHighStrokeIcon,
);
</script>

<template>
  <span class="flex shrink-0 items-center">
    <IconButton size="sm" :aria-label="media.muted ? labels.unmute : labels.mute" @click="media.toggleMute" :class="className">
      <component :is="Icon" aria-hidden="true" />
    </IconButton>
    <span
      :class="
        cn(
          'relative hidden h-5 w-16 items-center rounded-sm has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 @min-[30rem]:pointer-fine:flex',
          onDark ? 'has-[input:focus-visible]:outline-(--liteds-white)' : 'has-[input:focus-visible]:outline-ring',
        )
      "
    >
      <span aria-hidden="true" :class="cn('h-1 w-full overflow-hidden rounded-full', onDark ? 'bg-(--liteds-white)/30' : 'bg-muted')">
        <span
          :class="cn('block h-full rounded-full', onDark ? 'bg-(--liteds-white)' : 'bg-primary')"
          :style="{ width: `${level * 100}%` }"
        ></span>
      </span>
      <input
        type="range"
        :min="0"
        :max="1"
        :step="0.05"
        :value="level"
        :aria-label="labels.volume"
        :aria-valuetext="`${Math.round(level * 100)}%`"
        @input="media.setVolume(Number(($event.target as HTMLInputElement).value))"
        @keydown="$event.stopPropagation()"
        class="absolute inset-0 m-0 size-full cursor-pointer appearance-none opacity-0"
      />
    </span>
  </span>
</template>
