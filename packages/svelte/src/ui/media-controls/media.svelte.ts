import { untrack } from "svelte";

/** The state of an `<audio>` or `<video>`, and the ways to change it. */
export function useMedia(element: () => HTMLMediaElement | null) {
  const now = $state({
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
    const media = element();
    if (!media) return;
    const { buffered, duration } = media;
    Object.assign(now, {
      playing: !media.paused && !media.ended,
      time: media.currentTime,
      duration: Number.isFinite(duration) ? duration : 0,
      buffered: buffered.length ? buffered.end(buffered.length - 1) : 0,
      muted: media.muted || media.volume === 0,
      volume: media.volume,
      rate: media.playbackRate,
      failed: Boolean(media.error),
    });
  };
  $effect(() => {
    const media = element();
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
    const wait = () => {
      now.waiting = true;
    };
    const resume = () => {
      now.waiting = false;
    };
    for (const name of events) media.addEventListener(name, read);
    media.addEventListener("waiting", wait);
    for (const name of ["playing", "canplay", "pause", "error"]) media.addEventListener(name, resume);
    // The file may have loaded before this ran.
    untrack(read);
    return () => {
      for (const name of events) media.removeEventListener(name, read);
      media.removeEventListener("waiting", wait);
      for (const name of ["playing", "canplay", "pause", "error"]) media.removeEventListener(name, resume);
    };
  });

  const toggle = () => {
    const media = element();
    if (!media) return;
    // A browser may refuse to play; the button then simply stays on Play.
    if (media.paused) media.play()?.catch(() => undefined);
    else media.pause();
  };
  const seek = (time: number) => {
    const media = element();
    if (!media || !Number.isFinite(media.duration)) return;
    media.currentTime = Math.min(media.duration, Math.max(0, time));
    read();
  };
  const skip = (seconds: number) => seek((element()?.currentTime ?? 0) + seconds);
  const setVolume = (volume: number) => {
    const media = element();
    if (!media) return;
    media.volume = Math.min(1, Math.max(0, volume));
    media.muted = volume <= 0;
  };
  const toggleMute = () => {
    const media = element();
    if (!media) return;
    if (media.volume === 0) media.volume = 0.5;
    else media.muted = !media.muted;
  };
  const setRate = (rate: number) => {
    const media = element();
    if (media) media.playbackRate = rate;
  };
  return Object.assign(now, { toggle, seek, skip, setVolume, toggleMute, setRate });
}

export type Media = ReturnType<typeof useMedia>;

/** Pauses the other players on the page when one starts. */
export function useOnlyOne(element: () => HTMLMediaElement | null, playing: () => boolean) {
  $effect(() => {
    if (!playing()) return;
    for (const other of document.querySelectorAll<HTMLMediaElement>("[data-slot=audio-player] audio, [data-slot=video-player] video")) {
      if (other !== untrack(element)) other.pause();
    }
  });
}
