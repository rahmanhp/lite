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

export const RATES = [0.5, 0.75, 1, 1.25, 1.5, 2];
