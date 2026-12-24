"use client";

import { ArrowDownStrokeIcon } from "@liteds/icons-react";
import { useEffect, useRef, useState, type ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";

const LABELS = {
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

export type TranscriptProps = Omit<ComponentProps<"div">, "children"> & {
  segments: TranscriptSegment[];
  /** Where the recording is, in seconds. Lights up the words up to here. Leave it out for a live transcript. */
  time?: number;
  /** Makes every segment a button that plays from there. */
  onSeek?: (time: number) => void;
  labels?: Partial<typeof LABELS>;
};

const TONES = [
  "bg-primary-subtle text-link",
  "bg-success-subtle text-success",
  "bg-warning-subtle text-warning",
  "bg-info-subtle text-info",
];
const calm = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** 75 as "1:15", 3675 as "1:01:15". */
function formatTime(seconds: number) {
  const s = Math.floor(seconds);
  const parts = [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60];
  const [h, m, rest] = parts;
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(rest).padStart(2, "0")}` : `${m}:${String(rest).padStart(2, "0")}`;
}

/** The words of the segment that plays: said ones are dark, the rest is muted. */
function Words({ segment, time }: { segment: TranscriptSegment; time: number }) {
  const words = segment.text.split(/(?<=\s)/);
  const length = segment.text.length || 1;
  // Without times per word, each word takes as long as its share of the letters.
  const said = ((time - segment.start) / Math.max(0.1, segment.end - segment.start)) * length;
  let at = 0;
  return words.map((word, i) => {
    const on = at < said;
    at += word.length;
    return (
      <span key={i} className={cn("transition-colors duration-(--duration-slow)", on ? "text-fg" : "text-fg-muted")}>
        {word}
      </span>
    );
  });
}

/**
 * What was said, by whom and when. With a recording, it lights up the words as they play, scrolls along, and plays from
 * any line. Live, new lines come in at the end and words that can still change are muted.
 */
export function Transcript({ segments, time, onSeek, labels, className, ...props }: TranscriptProps) {
  const l = { ...LABELS, ...labels };
  const view = useRef<HTMLDivElement>(null);
  const [following, setFollowing] = useState(true);
  const live = time === undefined;
  const speakers = [...new Set(segments.map((segment) => segment.speaker))];
  const now = live
    ? segments[segments.length - 1]
    : (segments.findLast((segment) => segment.start <= time) ?? segments[0]);
  const length = now?.text.length;

  const scroll = (id: string | undefined) => {
    const el = view.current;
    const row = id === undefined ? null : el?.querySelector<HTMLElement>(`[data-segment="${CSS.escape(id)}"]`);
    if (!el || !row) return;
    const top = live ? el.scrollHeight : row.offsetTop - (el.clientHeight - row.offsetHeight) / 2;
    el.scrollTo?.({ top, behavior: calm() ? "auto" : "smooth" });
  };
  const id = now?.id;
  useEffect(() => {
    if (following) scroll(id);
    // `length`: a live line grows while people talk.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- scroll only reads refs
  }, [id, length, following]);

  return (
    <div
      data-slot="transcript"
      className={cn("relative flex w-full flex-col overflow-hidden rounded-lg border border-line bg-bg text-left", className)}
      {...props}
    >
      <div
        ref={view}
        role={live ? "log" : "region"}
        aria-label={l.transcript}
        tabIndex={0}
        // Only a scroll by the reader stops following, not the one this component starts.
        onWheel={() => setFollowing(false)}
        onTouchMove={() => setFollowing(false)}
        onKeyDown={(event) => {
          if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(event.key)) setFollowing(false);
        }}
        className="relative max-h-90 min-h-0 flex-1 overflow-y-auto p-2 focus-visible:-outline-offset-2"
      >
        {segments.map((segment, i) => {
          const first = segments[i - 1]?.speaker !== segment.speaker;
          const playing = !live && segment.id === id;
          const text = (
            <span className={cn("text-small", segment.interim || (!live && segment.start > time) ? "text-fg-muted" : "text-fg")}>
              {playing ? <Words segment={segment} time={time} /> : segment.text}
              {segment.interim && <span aria-hidden="true" className="ml-1 inline-block h-3.5 w-0.5 animate-blink bg-link align-middle" />}
            </span>
          );
          const row = "flex w-full gap-3 rounded-md px-2 py-1.5 text-left transition-colors";
          const content = (
            <>
              <span className="flex min-w-0 flex-1 flex-col">
                {text}
              </span>
              <span className="shrink-0 pt-0.5 text-caption text-fg-muted tabular-nums">{formatTime(segment.start)}</span>
            </>
          );
          return (
            <div key={segment.id} data-segment={segment.id} data-playing={playing || undefined} className={cn("flex animate-message-in gap-2", first && i > 0 && "mt-3")}>
              <span
                aria-hidden="true"
                className={cn(
                  "mt-1 flex size-7 shrink-0 items-center justify-center rounded-full text-caption font-medium",
                  first ? TONES[speakers.indexOf(segment.speaker) % TONES.length] : "h-0",
                )}
              >
                {first && segment.speaker.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                {first && <p className="px-2 pt-1 text-caption font-medium text-fg">{segment.speaker}</p>}
                {onSeek ? (
                  <button
                    type="button"
                    aria-current={playing || undefined}
                    title={l.play(formatTime(segment.start))}
                    onClick={() => {
                      onSeek(segment.start);
                      setFollowing(true);
                    }}
                    className={cn(row, "cursor-pointer hover:bg-surface focus-visible:-outline-offset-2", playing && "bg-surface")}
                  >
                    {content}
                  </button>
                ) : (
                  <div className={cn(row, playing && "bg-surface")}>{content}</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {!following && (
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            setFollowing(true);
            view.current?.focus({ preventScroll: true });
          }}
          className="absolute bottom-3 left-1/2 -translate-x-1/2 animate-spring-in rounded-full shadow-md"
        >
          <ArrowDownStrokeIcon aria-hidden="true" />
          {l.follow}
        </Button>
      )}
    </div>
  );
}
