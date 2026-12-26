/** @jsxImportSource preact */
import { arrowClockwiseStrokeIcon, arrowCounterClockwiseStrokeIcon, musicNoteStrokeIcon, pauseSolidIcon, playSolidIcon } from "@liteds/icons";
import { useRef } from "preact/compat";
import { cn } from "@/lib/cn";
import type { Content } from "@/lib/content";
import { createIcon } from "@/lib/icon";
import type { ComponentProps } from "@/lib/props";
import { clock } from "../data-utils/data-utils";
import { IconButton } from "../icon-button/preact";
import { fill } from "../input-utils/input-utils";
import { MEDIA_LABELS } from "../media-controls/media-controls";
import { SeekBar, SpeedMenu, useMedia, useOnlyOne, VolumeControl } from "../media-controls/preact";
import { SKIP } from "./audio-player";

const PauseSolidIcon = createIcon(pauseSolidIcon);
const PlaySolidIcon = createIcon(playSolidIcon);
const MusicNoteStrokeIcon = createIcon(musicNoteStrokeIcon);
const ArrowCounterClockwiseStrokeIcon = createIcon(arrowCounterClockwiseStrokeIcon);
const ArrowClockwiseStrokeIcon = createIcon(arrowClockwiseStrokeIcon);

export type AudioPlayerProps = Omit<ComponentProps<"div">, "children" | "title"> & {
  src: string;
  title: string;
  /** Who made it, or the name of the show. */
  artist?: string;
  /** A picture. Without one there is a note. */
  cover?: Content;
  /** The shape of the sound, from 0 to 1, drawn in place of the bar. */
  peaks?: number[];
  /** `compact` is one row, for a voice message or a list. */
  size?: "default" | "compact";
  preload?: "none" | "metadata" | "auto";
  labels?: Partial<typeof MEDIA_LABELS>;
};
/** Plays a sound file: an episode, a song or a voice message. Starting one stops the others on the page. */
export function AudioPlayer({ src, title, artist, cover, peaks, size = "default", preload = "metadata", labels, className, ...props }: AudioPlayerProps) {
  const l = { ...MEDIA_LABELS, ...labels };
  const audio = useRef<HTMLAudioElement>(null);
  const media = useMedia(audio);
  useOnlyOne(audio, media.playing);
  const compact = size === "compact";

  const play = (
    <IconButton variant="primary" size={compact ? "md" : "lg"} aria-label={media.playing ? l.pause : l.play} disabled={media.failed} onClick={media.toggle} className="rounded-full">
      {media.playing ? <PauseSolidIcon aria-hidden="true" /> : <PlaySolidIcon aria-hidden="true" />}
    </IconButton>
  );
  const time = (value: number) => <span className="shrink-0 text-caption text-fg-muted tabular-nums">{clock(value)}</span>;

  return (
    <div data-slot="audio-player" role="group" aria-label={title} className={cn("@container w-full rounded-lg border border-line bg-bg text-left", compact ? "p-2 pr-3" : "p-4", className)} {...props}>
      <audio ref={audio} src={src} preload={preload} />
      {compact ? (
        <div className="flex items-center gap-3">
          {play}
          <SeekBar media={media} labels={l} peaks={peaks} className={peaks && "h-8"} />
          {time(media.time > 0 ? media.time : media.duration)}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-md bg-primary-subtle text-link [&_img]:size-full [&_img]:object-cover [&>svg]:size-5">
              {cover ?? <MusicNoteStrokeIcon aria-hidden="true" />}
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-small font-semibold text-fg">{title}</span>
              {artist && <span className="truncate text-caption text-fg-muted">{artist}</span>}
            </span>
          </div>
          <div className="flex items-center gap-3">
            {time(media.time)}
            <SeekBar media={media} labels={l} peaks={peaks} />
            {time(media.duration)}
          </div>
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <VolumeControl media={media} labels={l} />
            <div className="flex items-center gap-2">
              <IconButton aria-label={fill(l.back, { seconds: SKIP })} onClick={() => media.skip(-SKIP)}>
                <ArrowCounterClockwiseStrokeIcon aria-hidden="true" />
              </IconButton>
              {play}
              <IconButton aria-label={fill(l.forward, { seconds: SKIP })} onClick={() => media.skip(SKIP)}>
                <ArrowClockwiseStrokeIcon aria-hidden="true" />
              </IconButton>
            </div>
            <SpeedMenu media={media} labels={l} className="justify-self-end" />
          </div>
        </div>
      )}
      {media.failed && (
        <p role="alert" className="mt-2 text-caption text-danger">
          {l.error}
        </p>
      )}
    </div>
  );
}
