import { computed, type Ref, shallowRef, watch } from "vue";

/** Shared parts of the Audio Player and the Video Player: the state of the media element, the seek bar, speed and sound. */
export const MEDIA_LABELS = {
  play: "Play",
  pause: "Pause",
  back: "Back {seconds} seconds",
  forward: "Forward {seconds} seconds",
  seek: "Position",
  position: "{at} of {total}",
  mute: "Mute",
  unmute: "Unmute",
  volume: "Volume",
  speed: "Speed, {rate}×",
  error: "This file can't be played.",
};

export type MediaLabels = typeof MEDIA_LABELS;

export function useMedia(element: Readonly<Ref<HTMLMediaElement | null>>) {
  const state = shallowRef({
    playing: false,
    time: 0,
    duration: 0,
    buffered: 0,
    muted: false,
    volume: 1,
    rate: 1,
    waiting: false,
    failed: false,
  });
  // The element is the source of truth: every event reads its state again.
  const read = () => {
    const media = element.value;
    if (!media) return;
    const { buffered, duration } = media;
    state.value = {
      ...state.value,
      playing: !media.paused && !media.ended,
      time: media.currentTime,
      duration: Number.isFinite(duration) ? duration : 0,
      buffered: buffered.length ? buffered.end(buffered.length - 1) : 0,
      muted: media.muted || media.volume === 0,
      volume: media.volume,
      rate: media.playbackRate,
      failed: Boolean(media.error),
    };
  };
  watch(
    element,
    (media, _, onCleanup) => {
      if (!media) return;
      const events = [
        "play",
        "pause",
        "ended",
        "timeupdate",
        "seeked",
        "durationchange",
        "loadedmetadata",
        "progress",
        "volumechange",
        "ratechange",
        "error",
        "emptied",
      ];
      const wait = () => (state.value = { ...state.value, waiting: true });
      const resume = () => (state.value = { ...state.value, waiting: false });
      for (const name of events) media.addEventListener(name, read);
      media.addEventListener("waiting", wait);
      for (const name of ["playing", "canplay", "pause", "error"]) media.addEventListener(name, resume);
      // The file may have loaded before this ran.
      read();
      onCleanup(() => {
        for (const name of events) media.removeEventListener(name, read);
        media.removeEventListener("waiting", wait);
        for (const name of ["playing", "canplay", "pause", "error"]) media.removeEventListener(name, resume);
      });
    },
    { flush: "post" },
  );

  const toggle = () => {
    const media = element.value;
    if (!media) return;
    // A browser may refuse to play; the button then simply stays on Play.
    if (media.paused) media.play()?.catch(() => undefined);
    else media.pause();
  };
  const seek = (time: number) => {
    const media = element.value;
    if (!media || !Number.isFinite(media.duration)) return;
    media.currentTime = Math.min(media.duration, Math.max(0, time));
    read();
  };
  const skip = (seconds: number) => seek((element.value?.currentTime ?? 0) + seconds);
  const setVolume = (volume: number) => {
    const media = element.value;
    if (!media) return;
    media.volume = Math.min(1, Math.max(0, volume));
    media.muted = volume <= 0;
  };
  const toggleMute = () => {
    const media = element.value;
    if (!media) return;
    if (media.volume === 0) media.volume = 0.5;
    else media.muted = !media.muted;
  };
  const setRate = (rate: number) => {
    if (element.value) element.value.playbackRate = rate;
  };
  return computed(() => ({ ...state.value, toggle, seek, skip, setVolume, toggleMute, setRate }));
}

export type Media = ReturnType<typeof useMedia>["value"];

export const RATES = [0.5, 0.75, 1, 1.25, 1.5, 2];

/** Pauses the other players on the page when one starts. */
export function useOnlyOne(element: Readonly<Ref<HTMLMediaElement | null>>, playing: () => boolean) {
  watch(playing, (now) => {
    if (!now) return;
    for (const other of document.querySelectorAll<HTMLMediaElement>("[data-slot=audio-player] audio, [data-slot=video-player] video")) {
      if (other !== element.value) other.pause();
    }
  });
}
