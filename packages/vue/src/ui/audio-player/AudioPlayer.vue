<script setup lang="ts">
import {
  ArrowClockwiseStrokeIcon,
  ArrowCounterClockwiseStrokeIcon,
  MusicNoteStrokeIcon,
  PauseSolidIcon,
  PlaySolidIcon,
} from "@liteds/icons-vue";
import { computed, type HTMLAttributes, useTemplateRef } from "vue";
import { cn } from "@/lib/cn";
import { clock } from "../data-utils";
import { IconButton } from "../icon-button";
import { fill } from "../input-utils";
import { MEDIA_LABELS, SeekBar, SpeedMenu, useMedia, useOnlyOne, VolumeControl } from "../media-controls";
import { SKIP } from "./audio-player";

/** Plays a sound file: an episode, a song or a voice message. Starting one stops the others on the page. */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "title"> {
  class?: HTMLAttributes["class"];
  src: string;
  title: string;
  /** Who made it, or the name of the show. */
  artist?: string;
  /** A picture. Without one there is a note. */
  cover?: string;
  /** The shape of the sound, from 0 to 1, drawn in place of the bar. */
  peaks?: number[];
  /** `compact` is one row, for a voice message or a list. */
  size?: "default" | "compact";
  preload?: "none" | "metadata" | "auto";
  labels?: Partial<typeof MEDIA_LABELS>;
}
const { class: className, src, title, artist, cover, peaks, size = "default", preload = "metadata", labels } = defineProps<Props>();

const l = computed(() => ({ ...MEDIA_LABELS, ...labels }));
const audio = useTemplateRef<HTMLAudioElement>("audio");
const media = useMedia(audio);
useOnlyOne(audio, () => media.value.playing);
const compact = computed(() => size === "compact");
</script>

<template>
  <div
    data-slot="audio-player"
    role="group"
    :aria-label="title"
    :class="cn('@container w-full rounded-lg border border-line bg-bg text-left', compact ? 'p-2 pr-3' : 'p-4', className)"
  >
    <audio ref="audio" :src="src" :preload="preload"></audio>
    <div v-if="compact" class="flex items-center gap-3">
      <IconButton
        variant="primary"
        :size="compact ? 'md' : 'lg'"
        :aria-label="media.playing ? l.pause : l.play"
        :disabled="media.failed"
        @click="media.toggle"
        class="rounded-full"
      >
        <PauseSolidIcon v-if="media.playing" aria-hidden="true" />
        <PlaySolidIcon v-else aria-hidden="true" />
      </IconButton>
      <SeekBar :media="media" :labels="l" :peaks="peaks" :class="peaks && 'h-8'" />
      <span class="shrink-0 text-caption text-fg-muted tabular-nums">{{ clock(media.time > 0 ? media.time : media.duration) }}</span>
    </div>
    <div v-else class="flex flex-col gap-3">
      <div class="flex items-center gap-3">
        <span
          class="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-md bg-primary-subtle text-link [&_img]:size-full [&_img]:object-cover [&>svg]:size-5"
        >
          <slot name="cover">
            <template v-if="cover">{{ cover }}</template>
            <MusicNoteStrokeIcon v-else aria-hidden="true" />
          </slot>
        </span>
        <span class="flex min-w-0 flex-1 flex-col">
          <span class="truncate text-small font-semibold text-fg">{{ title }}</span>
          <span v-if="artist" class="truncate text-caption text-fg-muted">{{ artist }}</span>
        </span>
      </div>
      <div class="flex items-center gap-3">
        <span class="shrink-0 text-caption text-fg-muted tabular-nums">{{ clock(media.time) }}</span>
        <SeekBar :media="media" :labels="l" :peaks="peaks" />
        <span class="shrink-0 text-caption text-fg-muted tabular-nums">{{ clock(media.duration) }}</span>
      </div>
      <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <VolumeControl :media="media" :labels="l" />
        <div class="flex items-center gap-2">
          <IconButton :aria-label="fill(l.back, { seconds: SKIP })" @click="media.skip(-SKIP)">
            <ArrowCounterClockwiseStrokeIcon aria-hidden="true" />
          </IconButton>
          <IconButton
            variant="primary"
            :size="compact ? 'md' : 'lg'"
            :aria-label="media.playing ? l.pause : l.play"
            :disabled="media.failed"
            @click="media.toggle"
            class="rounded-full"
          >
            <PauseSolidIcon v-if="media.playing" aria-hidden="true" />
            <PlaySolidIcon v-else aria-hidden="true" />
          </IconButton>
          <IconButton :aria-label="fill(l.forward, { seconds: SKIP })" @click="media.skip(SKIP)">
            <ArrowClockwiseStrokeIcon aria-hidden="true" />
          </IconButton>
        </div>
        <SpeedMenu :media="media" :labels="l" class="justify-self-end" />
      </div>
    </div>
    <p v-if="media.failed" role="alert" class="mt-2 text-caption text-danger">{{ l.error }}</p>
  </div>
</template>
