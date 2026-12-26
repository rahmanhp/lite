import type { HTMLAttributes } from "svelte/elements";

export const LABELS = {
  start: "Start talking",
  cancel: "Cancel recording",
  finish: "Finish recording",
  listening: "Listening",
  processing: "Writing down what you said",
  error: "The microphone is off. Allow it in the settings of your browser.",
  retry: "Try again",
};

export type VoiceInputProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  status?: "idle" | "listening" | "processing" | "error";
  /** The microphone, from `getUserMedia`. The bars follow the voice. */
  stream?: MediaStream | null;
  /** The loudness from 0 to 1, when you measure it yourself. */
  level?: number;
  onStart?: () => void;
  /** Stops and throws the recording away. */
  onCancel?: () => void;
  /** Stops and keeps the recording. */
  onFinish?: () => void;
  /** The line for an error. */
  error?: string;
  disabled?: boolean;
  labels?: Partial<typeof LABELS>;
};

export const BARS = 48;

/** A new bar every 80 ms: about four seconds of voice on screen. */
export const STEP = 80;
