"use client";

import { GaugeStrokeIcon, SpeakerHighStrokeIcon, SpeakerLowStrokeIcon, SpeakerSlashStrokeIcon } from "@liteds/icons-react";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { cn } from "@/lib/cn";
import { clock } from "./data-utils";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./dropdown-menu";
import { IconButton } from "./icon-button";
import { fill } from "./input-utils";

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

export function useMedia(ref: RefObject<HTMLMediaElement | null>) {
  const [state, setState] = useState({ playing: false, time: 0, duration: 0, buffered: 0, muted: false, volume: 1, rate: 1, waiting: false, failed: false });
  // The element is the source of truth: every event reads its state again.
  const read = useCallback(() => {
    const media = ref.current;
    if (!media) return;
    const { buffered, duration } = media;
    setState((prev) => ({
      ...prev,
      playing: !media.paused && !media.ended,
      time: media.currentTime,
      duration: Number.isFinite(duration) ? duration : 0,
      buffered: buffered.length ? buffered.end(buffered.length - 1) : 0,
      muted: media.muted || media.volume === 0,
      volume: media.volume,
      rate: media.playbackRate,
      failed: Boolean(media.error),
    }));
  }, [ref]);
  useEffect(() => {
    const media = ref.current;
    if (!media) return;
    const events = ["play", "pause", "ended", "timeupdate", "seeked", "durationchange", "loadedmetadata", "progress", "volumechange", "ratechange", "error", "emptied"];
    const wait = () => setState((prev) => ({ ...prev, waiting: true }));
    const resume = () => setState((prev) => ({ ...prev, waiting: false }));
    for (const name of events) media.addEventListener(name, read);
    media.addEventListener("waiting", wait);
    for (const name of ["playing", "canplay", "pause", "error"]) media.addEventListener(name, resume);
    // The file may have loaded before this ran.
    read();
    return () => {
      for (const name of events) media.removeEventListener(name, read);
      media.removeEventListener("waiting", wait);
      for (const name of ["playing", "canplay", "pause", "error"]) media.removeEventListener(name, resume);
    };
  }, [ref, read]);

  const toggle = () => {
    const media = ref.current;
    if (!media) return;
    // A browser may refuse to play; the button then simply stays on Play.
    if (media.paused) media.play()?.catch(() => undefined);
    else media.pause();
  };
  const seek = (time: number) => {
    const media = ref.current;
    if (!media || !Number.isFinite(media.duration)) return;
    media.currentTime = Math.min(media.duration, Math.max(0, time));
    read();
  };
  const skip = (seconds: number) => seek((ref.current?.currentTime ?? 0) + seconds);
  const setVolume = (volume: number) => {
    const media = ref.current;
    if (!media) return;
    media.volume = Math.min(1, Math.max(0, volume));
    media.muted = volume <= 0;
  };
  const toggleMute = () => {
    const media = ref.current;
    if (!media) return;
    if (media.volume === 0) media.volume = 0.5;
    else media.muted = !media.muted;
  };
  const setRate = (rate: number) => {
    if (ref.current) ref.current.playbackRate = rate;
  };
  return { ...state, toggle, seek, skip, setVolume, toggleMute, setRate };
}
export type Media = ReturnType<typeof useMedia>;

/** Where the media is, as a native slider on top of a bar, or of the shape of the sound. */
export function SeekBar({ media, labels, peaks, onDark = false, className }: { media: Media; labels: MediaLabels; peaks?: number[]; onDark?: boolean; className?: string }) {
  const { time, duration, buffered } = media;
  const share = duration ? time / duration : 0;
  const played = onDark ? "bg-(--liteds-white)" : "bg-primary";
  return (
    <div
      className={cn(
        "group/seek relative flex min-w-0 flex-1 items-center rounded-sm has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2",
        onDark ? "has-[input:focus-visible]:outline-(--liteds-white)" : "has-[input:focus-visible]:outline-ring",
        peaks ? "h-10" : "h-5",
        className,
      )}
    >
      {peaks ? (
        <span aria-hidden="true" className="flex size-full items-center gap-px">
          {peaks.map((peak, i) => (
            <span
              key={i}
              className={cn("min-w-px flex-1 rounded-full transition-colors", (i + 0.5) / peaks.length <= share ? played : "bg-line-strong")}
              style={{ height: `${Math.max(8, peak * 100)}%` }}
            />
          ))}
        </span>
      ) : (
        <>
          <span aria-hidden="true" className={cn("relative h-1 w-full overflow-hidden rounded-full transition-[height] group-hover/seek:h-1.5", onDark ? "bg-(--liteds-white)/30" : "bg-muted")}>
            <span
              className={cn("absolute inset-y-0 left-0", onDark ? "bg-(--liteds-white)/40" : "bg-line-strong")}
              style={{ width: `${duration ? (buffered / duration) * 100 : 0}%` }}
            />
            <span className={cn("absolute inset-y-0 left-0 rounded-full", played)} style={{ width: `${share * 100}%` }} />
          </span>
          <span
            aria-hidden="true"
            className={cn("absolute size-3 -translate-x-1/2 rounded-full opacity-0 shadow-sm transition-opacity group-hover/seek:opacity-100 group-has-[input:focus-visible]/seek:opacity-100", played)}
            style={{ left: `${share * 100}%` }}
          />
        </>
      )}
      <input
        type="range"
        min={0}
        max={duration || 1}
        step="any"
        value={Math.min(time, duration || 1)}
        disabled={!duration}
        aria-label={labels.seek}
        aria-valuetext={fill(labels.position, { at: clock(time), total: clock(duration) })}
        onChange={(event) => media.seek(Number(event.target.value))}
        // A step of the browser would be a hundredth of the file: five seconds is easier to follow.
        onKeyDown={(event) => {
          const move = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -30, PageUp: 30 }[event.key];
          if (move === undefined) return;
          event.preventDefault();
          event.stopPropagation();
          media.skip(move);
        }}
        className="absolute inset-0 m-0 size-full cursor-pointer appearance-none opacity-0 disabled:cursor-default"
      />
    </div>
  );
}

const RATES = [0.5, 0.75, 1, 1.25, 1.5, 2];

/** How fast it plays, in a menu. */
export function SpeedMenu({ media, labels, className }: { media: Media; labels: MediaLabels; className?: string }) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <IconButton size="sm" aria-label={fill(labels.speed, { rate: media.rate })} className={cn("w-auto min-w-8 px-1.5", className)}>
          {media.rate === 1 ? <GaugeStrokeIcon aria-hidden="true" /> : <span className="text-caption font-semibold tabular-nums">{media.rate}×</span>}
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" side="top" className="min-w-24">
        {RATES.map((rate) => (
          <DropdownMenuItem key={rate} role="menuitemradio" aria-checked={rate === media.rate} onSelect={() => media.setRate(rate)} className={cn("tabular-nums", rate === media.rate && "font-semibold text-link")}>
            {rate}×
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Mute, with a volume bar next to it where there is a mouse (phones set the volume with their own buttons). */
export function VolumeControl({ media, labels, onDark = false, className }: { media: Media; labels: MediaLabels; onDark?: boolean; className?: string }) {
  const level = media.muted ? 0 : media.volume;
  const Icon = level === 0 ? SpeakerSlashStrokeIcon : level < 0.5 ? SpeakerLowStrokeIcon : SpeakerHighStrokeIcon;
  return (
    <span className="flex shrink-0 items-center">
      <IconButton size="sm" aria-label={media.muted ? labels.unmute : labels.mute} onClick={media.toggleMute} className={className}>
        <Icon aria-hidden="true" />
      </IconButton>
      <span
        className={cn(
          "relative hidden h-5 w-16 items-center rounded-sm has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 @min-[30rem]:pointer-fine:flex",
          onDark ? "has-[input:focus-visible]:outline-(--liteds-white)" : "has-[input:focus-visible]:outline-ring",
        )}
      >
        <span aria-hidden="true" className={cn("h-1 w-full overflow-hidden rounded-full", onDark ? "bg-(--liteds-white)/30" : "bg-muted")}>
          <span className={cn("block h-full rounded-full", onDark ? "bg-(--liteds-white)" : "bg-primary")} style={{ width: `${level * 100}%` }} />
        </span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={level}
          aria-label={labels.volume}
          aria-valuetext={`${Math.round(level * 100)}%`}
          onChange={(event) => media.setVolume(Number(event.target.value))}
          onKeyDown={(event) => event.stopPropagation()}
          className="absolute inset-0 m-0 size-full cursor-pointer appearance-none opacity-0"
        />
      </span>
    </span>
  );
}

/** Pauses the other players on the page when one starts. */
export function useOnlyOne(ref: RefObject<HTMLMediaElement | null>, playing: boolean) {
  const was = useRef(false);
  useEffect(() => {
    if (playing && !was.current) {
      for (const other of document.querySelectorAll<HTMLMediaElement>("[data-slot=audio-player] audio, [data-slot=video-player] video")) {
        if (other !== ref.current) other.pause();
      }
    }
    was.current = playing;
  }, [playing, ref]);
}
