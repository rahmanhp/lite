/** @jsxImportSource preact */
import { captionStrokeIcon, fullscreenEnterStrokeIcon, fullscreenExitStrokeIcon, pauseSolidIcon, playSolidIcon } from "@liteds/icons";
import { type KeyboardEvent, useEffect, useRef, useState } from "preact/compat";
import { cn } from "@/lib/cn";
import { createIcon } from "@/lib/icon";
import type { ComponentProps } from "@/lib/props";
import { clock } from "../data-utils/data-utils";
import { IconButton } from "../icon-button/preact";
import { SeekBar, SpeedMenu, useMedia, useOnlyOne, VolumeControl } from "../media-controls/preact";
import { Spinner } from "../spinner/preact";
import { LABELS, ON_DARK } from "./video-player";

const PlaySolidIcon = createIcon(playSolidIcon);
const PauseSolidIcon = createIcon(pauseSolidIcon);
const CaptionStrokeIcon = createIcon(captionStrokeIcon);
const FullscreenExitStrokeIcon = createIcon(fullscreenExitStrokeIcon);
const FullscreenEnterStrokeIcon = createIcon(fullscreenEnterStrokeIcon);

export type VideoPlayerProps = Omit<ComponentProps<"div">, "children" | "title"> & {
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
/**
 * A video with controls on top of the picture. They fade while it plays and nothing moves, and come back with the mouse,
 * a tap or a key.
 */
export function VideoPlayer({ src, title, poster, captions = [], loop, preload = "metadata", labels, className, ...props }: VideoPlayerProps) {
  const l = { ...LABELS, ...labels };
  const pressed = useRef(false);
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const media = useMedia(video);
  useOnlyOne(video, media.playing);
  const [awake, setAwake] = useState(true);
  const [full, setFull] = useState(false);
  const [captioned, setCaptioned] = useState(false);
  const [started, setStarted] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const wake = () => {
    setAwake(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAwake(false), 2500);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    const change = () => setFull(document.fullscreenElement === box.current && box.current !== null);
    document.addEventListener("fullscreenchange", change);
    return () => document.removeEventListener("fullscreenchange", change);
  }, []);

  const toggle = () => {
    setStarted(true);
    wake();
    pressed.current = !started;
    media.toggle();
  };
  // The large play button goes away after the first press: the focus moves on to the one in the bar, or the keys would stop.
  useEffect(() => {
    if (pressed.current) box.current?.querySelector<HTMLElement>("[data-play]")?.focus({ preventScroll: true });
    pressed.current = false;
  }, [started]);
  const toggleFull = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (box.current?.requestFullscreen) box.current.requestFullscreen().catch(() => undefined);
    // iPhones only let the video itself fill the screen.
    else (video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null)?.webkitEnterFullscreen?.();
  };
  const toggleCaptions = () => {
    const tracks = Array.from(video.current?.textTracks ?? []);
    tracks.forEach((track, i) => (track.mode = !captioned && i === 0 ? "showing" : "hidden"));
    setCaptioned(!captioned);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    wake();
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    // Space and Enter press the button that has the focus.
    const onButton = (event.target as HTMLElement).tagName === "BUTTON" && event.key === " ";
    const keys: Record<string, () => void> = {
      " ": toggle,
      k: toggle,
      ArrowLeft: () => media.skip(-5),
      ArrowRight: () => media.skip(5),
      m: media.toggleMute,
      f: toggleFull,
      ...(captions.length > 0 && { c: toggleCaptions }),
    };
    const run = keys[event.key];
    if (!run || onButton || !event.currentTarget.contains(event.target as Node)) return;
    event.preventDefault();
    run();
  };
  const hidden = media.playing && !awake;

  return (
    <div
      ref={box}
      data-slot="video-player"
      role="group"
      aria-label={title}
      onKeyDown={onKeyDown}
      onPointerMove={wake}
      onFocus={wake}
      className={cn(
        "group/video @container relative isolate aspect-16/9 w-full overflow-hidden rounded-lg bg-(--liteds-neutral-950) text-left text-(--liteds-white) [&:fullscreen]:rounded-none",
        hidden && "cursor-none",
        className,
      )}
      {...props}
    >
      <video ref={video} src={src} poster={poster} preload={preload} loop={loop} playsInline onClick={toggle} className="size-full object-contain">
        {captions.map((track) => (
          <track key={track.src} kind="captions" src={track.src} srcLang={track.language} label={track.label} />
        ))}
      </video>
      {media.waiting && media.playing && <Spinner aria-hidden="true" className="pointer-events-none absolute inset-0 m-auto size-8 text-(--liteds-white)" />}
      {!started && !media.failed && (
        <button
          type="button"
          aria-label={`${l.play}: ${title}`}
          onClick={toggle}
          className="absolute inset-0 z-10 flex cursor-pointer items-center justify-center -outline-offset-4 focus-visible:outline-(--liteds-white)"
        >
          <span className="flex size-16 items-center justify-center rounded-full bg-material-scrim transition-transform hover:scale-105">
            <PlaySolidIcon aria-hidden="true" className="size-7" />
          </span>
        </button>
      )}
      {media.failed && (
        <p role="alert" className="absolute inset-0 flex items-center justify-center p-6 text-center text-small">
          {l.error}
        </p>
      )}
      <div
        className={cn(
          "absolute inset-x-0 bottom-0 flex flex-col bg-linear-to-t from-(--liteds-neutral-950)/80 to-transparent px-3 pt-10 pb-2 transition-opacity duration-(--duration-slow) focus-within:opacity-100",
          hidden && "pointer-events-none opacity-0",
          !started && "invisible",
        )}
      >
        <SeekBar media={media} labels={l} onDark />
        <div className="flex items-center gap-1">
          <IconButton data-play="" size="sm" aria-label={media.playing ? l.pause : l.play} onClick={toggle} className={ON_DARK}>
            {media.playing ? <PauseSolidIcon aria-hidden="true" /> : <PlaySolidIcon aria-hidden="true" />}
          </IconButton>
          <VolumeControl media={media} labels={l} onDark className={ON_DARK} />
          <span className="mx-1 flex-1 truncate text-caption tabular-nums">
            {clock(media.time)} / {clock(media.duration)}
          </span>
          {captions.length > 0 && (
            <IconButton size="sm" aria-label={captioned ? l.captionsOff : l.captionsOn} onClick={toggleCaptions} className={cn(ON_DARK, captioned && "bg-(--liteds-white)/20")}>
              <CaptionStrokeIcon aria-hidden="true" />
            </IconButton>
          )}
          {/* A menu outside the player would be behind a video that fills the screen. */}
          {!full && <SpeedMenu media={media} labels={l} className={ON_DARK} />}
          <IconButton size="sm" aria-label={full ? l.exitFullscreen : l.fullscreen} onClick={toggleFull} className={ON_DARK}>
            {full ? <FullscreenExitStrokeIcon aria-hidden="true" /> : <FullscreenEnterStrokeIcon aria-hidden="true" />}
          </IconButton>
        </div>
      </div>
    </div>
  );
}
