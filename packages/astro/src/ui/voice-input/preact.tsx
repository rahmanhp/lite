/** @jsxImportSource preact */
import { cancelStrokeIcon, checkStrokeIcon, microphoneStrokeIcon, warningCircleStrokeIcon } from "@liteds/icons";
import { useEffect, useRef, useState } from "preact/compat";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";
import type { ComponentProps } from "@/lib/props";
import { useAudioLevel } from "../audio-level/preact";
import { IconButton } from "../icon-button/preact";
import { Spinner } from "../spinner/preact";
import { BARS, LABELS, STEP } from "./voice-input";

const CancelStrokeIcon = createIcon(cancelStrokeIcon);
const CheckStrokeIcon = createIcon(checkStrokeIcon);
const MicrophoneStrokeIcon = createIcon(microphoneStrokeIcon);
const WarningCircleStrokeIcon = createIcon(warningCircleStrokeIcon);

export type VoiceInputProps = Omit<ComponentProps<"div">, "children"> & {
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
/** The last seconds of the voice as bars, newest on the right. Drawn outside React, one style change per bar. */
function Waveform({ stream, level }: { stream?: MediaStream | null; level?: number }) {
  const root = useRef<HTMLSpanElement>(null);
  const now = useRef(0);
  useAudioLevel(stream, (value) => {
    now.current = value;
  });
  useEffect(() => {
    if (level !== undefined) now.current = level;
  }, [level]);
  useEffect(() => {
    const levels = new Array<number>(BARS).fill(0);
    const timer = setInterval(() => {
      levels.shift();
      levels.push(now.current);
      const bars = root.current?.children;
      if (bars) levels.forEach((value, i) => ((bars[i] as HTMLElement).style.transform = `scaleY(${Math.max(0.1, value)})`));
    }, STEP);
    return () => clearInterval(timer);
  }, []);
  return (
    <span ref={root} aria-hidden="true" className="flex h-7 min-w-0 flex-1 items-center justify-end gap-0.5 overflow-hidden">
      {Array.from({ length: BARS }, (_, i) => (
        <span
          key={i}
          className="h-full w-0.5 shrink-0 rounded-full bg-link transition-transform duration-(--duration-fast)"
          style={{ transform: "scaleY(0.1)", opacity: 0.3 + (0.7 * i) / BARS }}
        />
      ))}
    </span>
  );
}
function Timer() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - start) / 1000)), 250);
    return () => clearInterval(timer);
  }, []);
  return (
    <span role="timer" className="shrink-0 text-caption text-fg-muted tabular-nums">
      {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
    </span>
  );
}
/**
 * Talk instead of type. One round button; while it listens it grows into a bar with the voice, the time, Cancel and
 * Finish, then a spinner while the words are written down. Escape cancels. You start the microphone, it shows the state.
 */
export function VoiceInput({
  status = "idle",
  stream,
  level,
  onStart,
  onCancel,
  onFinish,
  error,
  disabled = false,
  labels,
  className,
  ...props
}: VoiceInputProps) {
  const l = { ...LABELS, ...labels };
  const root = useRef<HTMLDivElement>(null);
  const used = useRef(false);
  const listening = status === "listening";
  const processing = status === "processing";
  const bar = listening || processing;
  // The buttons change with the state: the focus goes to Finish, and back to the microphone at the end.
  useEffect(() => {
    if (!used.current) return;
    if (status === "processing") root.current?.focus({ preventScroll: true });
    else root.current?.querySelector<HTMLElement>("[data-main]")?.focus({ preventScroll: true });
    if (status !== "listening" && status !== "processing") used.current = false;
  }, [status]);

  return (
    <div
      ref={root}
      data-slot="voice-input"
      data-status={status}
      role="group"
      aria-label={bar ? l[status] : l.start}
      tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !listening) return;
        event.stopPropagation();
        onCancel?.();
      }}
      className={cn("flex w-full items-center gap-2.5 outline-none", className)}
      {...props}
    >
      <div
        className={cn(
          "flex h-11 shrink-0 items-center overflow-hidden rounded-full transition-[width,background-color] duration-(--duration-spring-snappy) ease-spring-snappy",
          bar ? "w-full max-w-100 shrink bg-muted" : "w-11",
        )}
      >
        {bar ? (
          <div className="flex w-full min-w-0 animate-fade-in items-center gap-3 px-1.5">
            {listening ? (
              <>
                <IconButton size="sm" aria-label={l.cancel} onClick={onCancel} className="rounded-full hover:bg-line">
                  <CancelStrokeIcon />
                </IconButton>
                <Waveform stream={stream} level={level} />
                <Timer />
                <IconButton size="sm" variant="primary" data-main="" aria-label={l.finish} onClick={onFinish} className="rounded-full">
                  <CheckStrokeIcon />
                </IconButton>
              </>
            ) : (
              <span className="flex items-center gap-2.5 px-2.5 text-small text-fg-muted">
                <Spinner size={16} className="[&_circle]:stroke-line-strong" />
                {l.processing}
              </span>
            )}
          </div>
        ) : (
          <IconButton
            size="lg"
            variant="primary"
            data-main=""
            aria-label={status === "error" ? l.retry : l.start}
            disabled={disabled}
            onClick={() => {
              used.current = true;
              onStart?.();
            }}
            className="rounded-full"
          >
            <MicrophoneStrokeIcon />
          </IconButton>
        )}
      </div>
      {status === "error" && (
        <p className="flex min-w-0 items-start gap-1.5 text-small text-danger">
          <WarningCircleStrokeIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {error ?? l.error}
        </p>
      )}
      <span role="status" className="sr-only">
        {listening ? l.listening : processing ? l.processing : status === "error" ? (error ?? l.error) : ""}
      </span>
    </div>
  );
}
