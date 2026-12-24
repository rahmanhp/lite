"use client";

import { MotionConfig, motion, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useEffect, type ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { useAudioLevel } from "./audio-level";

export type VoiceOrbStatus = "idle" | "listening" | "thinking" | "speaking";

const LABELS: Record<VoiceOrbStatus, string> = {
  idle: "Ready",
  listening: "Listening",
  thinking: "Thinking",
  speaking: "Speaking",
};

export type VoiceOrbProps = Omit<ComponentProps<"div">, "children"> & {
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

const SIZES = { sm: "size-16", md: "size-32", lg: "size-48" };
/** Seconds for one turn of the colors. */
const TURN: Record<VoiceOrbStatus, number> = { idle: 18, listening: 9, thinking: 2.5, speaking: 6 };

/** The colors inside: their token, size and place, and how much faster or slower than the others they turn. */
const CLOUDS = [
  ["bg-(--liteds-blue-600)", "inset-[-10%_25%_35%_-15%]", 1],
  ["bg-(--liteds-cyan-400)", "inset-[30%_-15%_-10%_30%]", -1.4],
  ["bg-(--liteds-blue-300)", "inset-[-15%_-10%_45%_45%]", 0.7],
  ["bg-(--liteds-cyan-200)", "inset-[50%_40%_-15%_0%]", -0.8],
] as const;

/**
 * The face of a voice conversation: a ball of slowly turning color. It breathes when it is ready, swells with the voice
 * while it listens or speaks, and turns fast while it thinks. With reduced motion it stands still and only the words
 * change.
 */
export function VoiceOrb({ status = "idle", size = "md", stream, level = 0, showLabel = false, labels, className, ...props }: VoiceOrbProps) {
  const l = { ...LABELS, ...labels };
  const still = useReducedMotion() ?? false;
  const loud = useSpring(0, { stiffness: 260, damping: 22 });
  const active = status === "listening" || status === "speaking";
  useAudioLevel(active && !still ? stream : null, (value) => loud.set(value));
  useEffect(() => {
    if (!stream) loud.set(active && !still ? level : 0);
  }, [stream, level, active, still, loud]);
  const body = useTransform(loud, [0, 1], [1, 1.14]);
  const halo = useTransform(loud, [0, 1], [1, 1.5]);
  const glow = useTransform(loud, [0, 1], [0.12, 0.32]);

  return (
    <MotionConfig reducedMotion="user">
      <div
        data-slot="voice-orb"
        data-status={status}
        className={cn("inline-flex flex-col items-center gap-5", className)}
        {...props}
      >
        <span aria-hidden="true" className={cn("relative m-[12%] flex shrink-0", SIZES[size])}>
          <motion.span style={{ scale: halo, opacity: glow }} className="absolute inset-0 rounded-full bg-primary" />
          <motion.span
            animate={{ scale: still || active ? 1 : status === "thinking" ? 0.92 : [1, 1.04, 1] }}
            transition={status === "idle" && !still ? { duration: 4, repeat: Infinity, ease: "easeInOut" } : { type: "spring", stiffness: 200, damping: 18 }}
            className="relative size-full"
          >
            <motion.span
              style={{ scale: body }}
              className="relative block size-full overflow-hidden rounded-full bg-(--liteds-blue-500) shadow-lg"
            >
              {CLOUDS.map(([color, place, speed]) => (
                <motion.span
                  // A new speed starts a new turn from where the color is now.
                  key={color}
                  animate={still ? undefined : { rotate: speed > 0 ? [null, 360] : [null, -360] }}
                  transition={{ duration: TURN[status] / Math.abs(speed), repeat: Infinity, ease: "linear", repeatType: "loop" }}
                  className="absolute inset-0"
                >
                  <span className={cn("absolute rounded-full opacity-90 blur-[0.75rem]", size === "lg" && "blur-[1.25rem]", size === "sm" && "blur-[0.375rem]", color, place)} />
                </motion.span>
              ))}
              {/* Light from above, and a soft edge. */}
              <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_22%,rgb(255_255_255/0.55),transparent_45%)] shadow-[inset_0_-0.5rem_1.25rem_rgb(255_255_255/0.25)]" />
            </motion.span>
          </motion.span>
        </span>
        <span role="status" className={cn("text-small font-medium text-fg-muted", !showLabel && "sr-only")}>
          {l[status]}
        </span>
      </div>
    </MotionConfig>
  );
}
