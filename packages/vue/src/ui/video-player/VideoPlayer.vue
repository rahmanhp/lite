<script setup lang="ts">
import { CaptionStrokeIcon, FullscreenEnterStrokeIcon, FullscreenExitStrokeIcon, PauseSolidIcon, PlaySolidIcon } from "@liteds/icons-vue";
import { computed, type HTMLAttributes, onBeforeUnmount, ref, useTemplateRef, watch, watchPostEffect } from "vue";
import { cn } from "@/lib/cn";
import { clock } from "../data-utils";
import { IconButton } from "../icon-button";
import { SeekBar, SpeedMenu, useMedia, useOnlyOne, VolumeControl } from "../media-controls";
import { Spinner } from "../spinner";
import { LABELS, ON_DARK } from "./video-player";

/**
 * A video with controls on top of the picture. They fade while it plays and nothing moves, and come back with the mouse,
 * a tap or a key.
 */

interface Props extends /* @vue-ignore */ Omit<HTMLAttributes, "title"> {
  class?: HTMLAttributes["class"];
  src: string;
  /** What the video is, for screen readers and on top of the picture. */
  title: string;
  /** The picture before it plays. */
  poster?: string;
  /** WebVTT files. Give a video with speech at least one. */
  captions?: { src: string; language: string; label: string }[];
  /** Plays again from the start when it ends. */
  loop?: boolean;
  preload?: "none" | "metadata" | "auto";
  labels?: Partial<typeof LABELS>;
}
const { class: className, src, title, poster, captions = [], loop, preload = "metadata", labels } = defineProps<Props>();

const l = computed(() => ({ ...LABELS, ...labels }));
let pressed = false;
const box = useTemplateRef<HTMLDivElement>("box");
const video = useTemplateRef<HTMLVideoElement>("video");
const media = useMedia(video);
useOnlyOne(video, () => media.value.playing);
const awake = ref(true);
const full = ref(false);
const captioned = ref(false);
const started = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

const wake = () => {
  awake.value = true;
  clearTimeout(timer);
  timer = setTimeout(() => (awake.value = false), 2500);
};
onBeforeUnmount(() => clearTimeout(timer));
watchPostEffect((onCleanup) => {
  const change = () => (full.value = document.fullscreenElement === box.value && box.value !== null);
  document.addEventListener("fullscreenchange", change);
  onCleanup(() => document.removeEventListener("fullscreenchange", change));
});

const toggle = () => {
  pressed = !started.value;
  started.value = true;
  wake();
  media.value.toggle();
};
// The large play button goes away after the first press: the focus moves on to the one in the bar, or the keys would stop.
watch(
  started,
  () => {
    if (pressed) box.value?.querySelector<HTMLElement>("[data-play]")?.focus({ preventScroll: true });
    pressed = false;
  },
  { flush: "post" },
);
const toggleFull = () => {
  if (document.fullscreenElement) void document.exitFullscreen();
  else if (box.value?.requestFullscreen) box.value.requestFullscreen().catch(() => undefined);
  // iPhones only let the video itself fill the screen.
  else (video.value as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null)?.webkitEnterFullscreen?.();
};
const toggleCaptions = () => {
  const tracks = Array.from(video.value?.textTracks ?? []);
  tracks.forEach((track, i) => (track.mode = !captioned.value && i === 0 ? "showing" : "hidden"));
  captioned.value = !captioned.value;
};
const onKeyDown = (event: KeyboardEvent) => {
  wake();
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  // Space and Enter press the button that has the focus.
  const onButton = (event.target as HTMLElement).tagName === "BUTTON" && event.key === " ";
  const keys: Record<string, () => void> = {
    " ": toggle,
    k: toggle,
    ArrowLeft: () => media.value.skip(-5),
    ArrowRight: () => media.value.skip(5),
    m: media.value.toggleMute,
    f: toggleFull,
    ...(captions.length > 0 && { c: toggleCaptions }),
  };
  const run = keys[event.key];
  if (!run || onButton || !(event.currentTarget as Element).contains(event.target as Node)) return;
  event.preventDefault();
  run();
};
const hidden = computed(() => media.value.playing && !awake.value);
</script>

<template>
  <div
    ref="box"
    data-slot="video-player"
    role="group"
    :aria-label="title"
    @keydown="onKeyDown"
    @pointermove="wake"
    @focusin="wake"
    :class="
      cn(
        'group/video @container relative isolate aspect-16/9 w-full overflow-hidden rounded-lg bg-(--liteds-neutral-950) text-left text-(--liteds-white) [&:fullscreen]:rounded-none',
        hidden && 'cursor-none',
        className,
      )
    "
  >
    <video
      ref="video"
      :src="src"
      :poster="poster"
      :preload="preload"
      :loop="loop"
      playsinline
      @click="toggle"
      class="size-full object-contain"
    >
      <track v-for="track in captions" :key="track.src" kind="captions" :src="track.src" :srclang="track.language" :label="track.label" />
    </video>
    <Spinner
      v-if="media.waiting && media.playing"
      aria-hidden="true"
      class="pointer-events-none absolute inset-0 m-auto size-8 text-(--liteds-white)"
    />
    <button
      v-if="!started && !media.failed"
      type="button"
      :aria-label="`${l.play}: ${title}`"
      @click="toggle"
      class="absolute inset-0 z-10 flex cursor-pointer items-center justify-center -outline-offset-4 focus-visible:outline-(--liteds-white)"
    >
      <span class="flex size-16 items-center justify-center rounded-full bg-material-scrim transition-transform hover:scale-105">
        <PlaySolidIcon aria-hidden="true" class="size-7" />
      </span>
    </button>
    <p v-if="media.failed" role="alert" class="absolute inset-0 flex items-center justify-center p-6 text-center text-small">
      {{ l.error }}
    </p>
    <div
      :class="
        cn(
          'absolute inset-x-0 bottom-0 flex flex-col bg-linear-to-t from-(--liteds-neutral-950)/80 to-transparent px-3 pt-10 pb-2 transition-opacity duration-(--duration-slow) focus-within:opacity-100',
          hidden && 'pointer-events-none opacity-0',
          !started && 'invisible',
        )
      "
    >
      <SeekBar :media="media" :labels="l" on-dark />
      <div class="flex items-center gap-1">
        <IconButton data-play="" size="sm" :aria-label="media.playing ? l.pause : l.play" @click="toggle" :class="ON_DARK">
          <PauseSolidIcon v-if="media.playing" aria-hidden="true" />
          <PlaySolidIcon v-else aria-hidden="true" />
        </IconButton>
        <VolumeControl :media="media" :labels="l" on-dark :class="ON_DARK" />
        <span class="mx-1 flex-1 truncate text-caption tabular-nums">{{ clock(media.time) }} / {{ clock(media.duration) }}</span>
        <IconButton
          v-if="captions.length > 0"
          size="sm"
          :aria-label="captioned ? l.captionsOff : l.captionsOn"
          @click="toggleCaptions"
          :class="cn(ON_DARK, captioned && 'bg-(--liteds-white)/20')"
        >
          <CaptionStrokeIcon aria-hidden="true" />
        </IconButton>
        <!-- A menu outside the player would be behind a video that fills the screen. -->
        <SpeedMenu v-if="!full" :media="media" :labels="l" :class="ON_DARK" />
        <IconButton size="sm" :aria-label="full ? l.exitFullscreen : l.fullscreen" @click="toggleFull" :class="ON_DARK">
          <FullscreenExitStrokeIcon v-if="full" aria-hidden="true" />
          <FullscreenEnterStrokeIcon v-else aria-hidden="true" />
        </IconButton>
      </div>
    </div>
  </div>
</template>
