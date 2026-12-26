import type { HTMLAttributes } from "svelte/elements";
import { MEDIA_LABELS } from "../media-controls";

export const LABELS = {
  ...MEDIA_LABELS,
  captionsOn: "Show captions",
  captionsOff: "Hide captions",
  fullscreen: "Full screen",
  exitFullscreen: "Exit full screen",
};

export type VideoPlayerProps = Omit<HTMLAttributes<HTMLDivElement>, "children" | "title"> & {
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
};

export const ON_DARK = "text-(--liteds-white) hover:bg-(--liteds-white)/20 focus-visible:outline-(--liteds-white)";
