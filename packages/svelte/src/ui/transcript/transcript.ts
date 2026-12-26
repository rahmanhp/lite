import type { HTMLAttributes } from "svelte/elements";

export const LABELS = {
  transcript: "Transcript",
  /** Goes back to the words that are playing. */
  follow: "Back to now",
  play: (time: string) => `Play from ${time}`,
};

export type TranscriptSegment = {
  id: string;
  speaker: string;
  /** Seconds from the start of the recording. */
  start: number;
  end: number;
  text: string;
  /** Still being heard: the words can change. */
  interim?: boolean;
};

export type TranscriptProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  segments: TranscriptSegment[];
  /** Where the recording is, in seconds. Lights up the words up to here. Leave it out for a live transcript. */
  time?: number;
  /** Makes every segment a button that plays from there. */
  onSeek?: (time: number) => void;
  labels?: Partial<typeof LABELS>;
};

export const TONES = [
  "bg-primary-subtle text-link",
  "bg-success-subtle text-success",
  "bg-warning-subtle text-warning",
  "bg-info-subtle text-info",
];

export const calm = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** 75 as "1:15", 3675 as "1:01:15". */
export function formatTime(seconds: number) {
  const s = Math.floor(seconds);
  const parts = [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60];
  const [h, m, rest] = parts;
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(rest).padStart(2, "0")}` : `${m}:${String(rest).padStart(2, "0")}`;
}
