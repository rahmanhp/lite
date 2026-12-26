import type { HTMLAttributes } from "svelte/elements";

export type VoiceOrbStatus = "idle" | "listening" | "thinking" | "speaking";

export const LABELS: Record<VoiceOrbStatus, string> = {
  idle: "Ready",
  listening: "Listening",
  thinking: "Thinking",
  speaking: "Speaking",
};

export type VoiceOrbProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  status?: VoiceOrbStatus;
  /** 64, 128 or 192px. */
  size?: "sm" | "md" | "lg";
  /** The sound of the person or of the assistant. The orb swells with it. */
  stream?: MediaStream | null;
  /** The loudness from 0 to 1, when you measure it yourself. */
  level?: number;
  /** Writes the state under the orb. Screen readers always hear it. */
  showLabel?: boolean;
  labels?: Partial<typeof LABELS>;
};

export const SIZES = { sm: "size-16", md: "size-32", lg: "size-48" };

/** Seconds for one turn of the colors. */
export const TURN: Record<VoiceOrbStatus, number> = { idle: 18, listening: 9, thinking: 2.5, speaking: 6 };

/** The colors inside: their token, size and place, and how much faster or slower than the others they turn. */
export const CLOUDS = [
  ["bg-(--liteds-blue-600)", "inset-[-10%_25%_35%_-15%]", 1],
  ["bg-(--liteds-cyan-400)", "inset-[30%_-15%_-10%_30%]", -1.4],
  ["bg-(--liteds-blue-300)", "inset-[-15%_-10%_45%_45%]", 0.7],
  ["bg-(--liteds-cyan-200)", "inset-[50%_40%_-15%_0%]", -0.8],
] as const;
