/** @jsxImportSource preact */
import { useEffect, useRef, useState } from "preact/compat";
import { spring } from "@/lib/browser/motion";
import { cn } from "@/lib/cn";
import type { ComponentProps } from "@/lib/props";
import { useAudioLevel } from "../audio-level/preact";
import { useCalm } from "../effect-utils/preact";
import { CLOUDS, LABELS, SIZES, TURN, type VoiceOrbStatus } from "./voice-orb";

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

/**
 * The face of a voice conversation: a ball of slowly turning color. It breathes when it is ready, swells with the voice
 * while it listens or speaks, and turns fast while it thinks. With reduced motion it stands still and only the words
 * change.
 */
export function VoiceOrb({ status = "idle", size = "md", stream, level = 0, showLabel = false, labels, className, ...props }: VoiceOrbProps) {
  const l = { ...LABELS, ...labels };
  const still = useCalm();
  const halo = useRef<HTMLSpanElement>(null);
  const ball = useRef<HTMLSpanElement>(null);
  const breath = useRef<HTMLSpanElement>(null);
  const [loud] = useState(() =>
    spring((value) => {
      if (halo.current) Object.assign(halo.current.style, { scale: `${1 + value * 0.5}`, opacity: `${0.12 + value * 0.2}` });
      if (ball.current) ball.current.style.scale = `${1 + value * 0.14}`;
    }),
  );
  const active = status === "listening" || status === "speaking";
  useAudioLevel(active && !still ? stream : null, loud.set);
  useEffect(() => {
    if (!stream) loud.set(active && !still ? level : 0);
  }, [stream, level, active, still, loud]);
  useEffect(() => loud.stop, [loud]);

  useEffect(() => {
    if (still || status !== "idle") return;
    const breathing = breath.current?.animate?.([{ scale: 1 }, { scale: 1.04 }, { scale: 1 }], { duration: 4000, iterations: Infinity, easing: "ease-in-out" });
    return () => breathing?.cancel();
  }, [status, still]);
  const turning = useRef<Animation[]>([]);
  useEffect(() => {
    if (still) return;
    const clouds = [...(ball.current?.querySelectorAll<HTMLElement>("[data-liteds-cloud]") ?? [])];
    turning.current = clouds.flatMap((cloud, i) => cloud.animate?.([{ rotate: "0deg" }, { rotate: `${Math.sign(CLOUDS[i][2]) * 360}deg` }], { duration: 1000, iterations: Infinity }) ?? []);
    return () => turning.current.forEach((turn) => turn.cancel());
  }, [still]);
  useEffect(() => {
    // A new speed goes on from where the color is now.
    turning.current.forEach((turn, i) => turn.updatePlaybackRate(Math.abs(CLOUDS[i][2]) / TURN[status]));
  }, [status, still]);

  return (
    <div data-slot="voice-orb" data-status={status} className={cn("inline-flex flex-col items-center gap-5", className)} {...props}>
      <span aria-hidden="true" className={cn("relative m-[12%] flex shrink-0", SIZES[size])}>
        <span ref={halo} style={{ opacity: 0.12 }} className="absolute inset-0 rounded-full bg-primary" />
        <span ref={breath} style={{ scale: !still && status === "thinking" ? "0.92" : undefined, transition: "scale 300ms" }} className="relative size-full">
          <span ref={ball} className="relative block size-full overflow-hidden rounded-full bg-(--liteds-blue-500) shadow-lg">
            {CLOUDS.map(([color, place]) => (
              <span key={color} data-liteds-cloud="" className="absolute inset-0">
                <span className={cn("absolute rounded-full opacity-90 blur-[0.75rem]", size === "lg" && "blur-[1.25rem]", size === "sm" && "blur-[0.375rem]", color, place)} />
              </span>
            ))}
            {/* Light from above, and a soft edge. */}
            <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_22%,rgb(255_255_255/0.55),transparent_45%)] shadow-[inset_0_-0.5rem_1.25rem_rgb(255_255_255/0.25)]" />
          </span>
        </span>
      </span>
      <span role="status" className={cn("text-small font-medium text-fg-muted", !showLabel && "sr-only")}>
        {l[status]}
      </span>
    </div>
  );
}
