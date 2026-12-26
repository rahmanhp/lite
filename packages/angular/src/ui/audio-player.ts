import { Component, computed, ElementRef, input, viewChild } from "@angular/core";
import {
  arrowClockwiseStrokeIcon,
  arrowCounterClockwiseStrokeIcon,
  musicNoteStrokeIcon,
  pauseSolidIcon,
  playSolidIcon,
} from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { elementOf } from "@/lib/reactive";
import { type Content, Render } from "@/lib/render";
import { clock } from "./data-utils";
import { IconButton } from "./icon-button";
import { fill } from "./input-utils";
import { MEDIA_LABELS, SeekBar, SpeedMenu, useMedia, useOnlyOne, VolumeControl } from "./media-controls";

const SKIP = 10;

/** Plays a sound file: an episode, a song or a voice message. Starting one stops the others on the page. */
@Component({
  selector: "[liteAudioPlayer]",
  imports: [Icon, IconButton, Render, SeekBar, SpeedMenu, VolumeControl],
  host: {
    "[attr.src]": "null",
    "[attr.title]": "null",
    "data-slot": "audio-player",
    role: "group",
    "[attr.aria-label]": "ariaLabel() ?? title()",
    "[class]": "classes()",
  },
  template: `
    <audio #audioRef [attr.src]="src()" [attr.preload]="preload()"></audio>
    @if (compact()) {
      <div class="flex items-center gap-3">
        <button
          liteIconButton
          variant="primary"
          [size]="compact() ? 'md' : 'lg'"
          [aria-label]="media().playing ? l().pause : l().play"
          [attr.disabled]="media().failed ? '' : null"
          (click)="media().toggle()"
          class="rounded-full"
        >
          @if (media().playing) {
            <svg [liteIcon]="pauseSolidIcon"></svg>
          } @else {
            <svg [liteIcon]="playSolidIcon"></svg>
          }
        </button>
        <div liteSeekBar [media]="media()" [labels]="l()" [peaks]="peaks()" [class]="peaks() ? 'h-8' : ''"></div>
        <span class="shrink-0 text-caption text-fg-muted tabular-nums">{{
          clock(media().time > 0 ? media().time : media().duration)
        }}</span>
      </div>
    } @else {
      <div class="flex flex-col gap-3">
        <div class="flex items-center gap-3">
          <span
            class="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-md bg-primary-subtle text-link [&_img]:size-full [&_img]:object-cover [&>svg]:size-5"
          >
            @if (cover()) {
              <ng-container *liteRender="cover(); let text">{{ text }}</ng-container>
            } @else {
              <svg [liteIcon]="musicNoteStrokeIcon"></svg>
            }
          </span>
          <span class="flex min-w-0 flex-1 flex-col">
            <span class="truncate text-small font-semibold text-fg">{{ title() }}</span>
            @if (artist()) {
              <span class="truncate text-caption text-fg-muted">{{ artist() }}</span>
            }
          </span>
        </div>
        <div class="flex items-center gap-3">
          <span class="shrink-0 text-caption text-fg-muted tabular-nums">{{ clock(media().time) }}</span>
          <div liteSeekBar [media]="media()" [labels]="l()" [peaks]="peaks()"></div>
          <span class="shrink-0 text-caption text-fg-muted tabular-nums">{{ clock(media().duration) }}</span>
        </div>
        <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <span liteVolumeControl [media]="media()" [labels]="l()"></span>
          <div class="flex items-center gap-2">
            <button liteIconButton [aria-label]="fill(l().back, { seconds: SKIP })" (click)="media().skip(-SKIP)">
              <svg [liteIcon]="arrowCounterClockwiseStrokeIcon"></svg>
            </button>
            <button
              liteIconButton
              variant="primary"
              [size]="compact() ? 'md' : 'lg'"
              [aria-label]="media().playing ? l().pause : l().play"
              [attr.disabled]="media().failed ? '' : null"
              (click)="media().toggle()"
              class="rounded-full"
            >
              @if (media().playing) {
                <svg [liteIcon]="pauseSolidIcon"></svg>
              } @else {
                <svg [liteIcon]="playSolidIcon"></svg>
              }
            </button>
            <button liteIconButton [aria-label]="fill(l().forward, { seconds: SKIP })" (click)="media().skip(SKIP)">
              <svg [liteIcon]="arrowClockwiseStrokeIcon"></svg>
            </button>
          </div>
          <button liteSpeedMenu [media]="media()" [labels]="l()" class="justify-self-end"></button>
        </div>
      </div>
    }
    @if (media().failed) {
      <p role="alert" class="mt-2 text-caption text-danger">{{ l().error }}</p>
    }
  `,
})
export class AudioPlayer {
  readonly src = input.required<string>();
  readonly title = input.required<string>();
  /** Who made it, or the name of the show. */
  readonly artist = input<string>();
  /** A picture. Without one there is a note. */
  readonly cover = input<Content>();
  /** The shape of the sound, from 0 to 1, drawn in place of the bar. */
  readonly peaks = input<number[]>();
  /** `compact` is one row, for a voice message or a list. */
  readonly size = input<"default" | "compact">("default");
  readonly preload = input<"none" | "metadata" | "auto">("metadata");
  readonly labels = input<Partial<typeof MEDIA_LABELS>>();
  protected readonly l = computed(() => ({ ...MEDIA_LABELS, ...this.labels() }));
  private readonly audioRef = viewChild<unknown, ElementRef<HTMLAudioElement>>("audioRef", { read: ElementRef });
  protected readonly audio = elementOf(this.audioRef);
  protected readonly media = useMedia(this.audio);
  protected readonly compact = computed(() => this.size() === "compact");
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("@container w-full rounded-lg border border-line bg-bg text-left", this.compact() ? "p-2 pr-3" : "p-4", this.userClass()),
  );
  protected readonly pauseSolidIcon = pauseSolidIcon;
  protected readonly playSolidIcon = playSolidIcon;
  protected readonly clock = clock;
  protected readonly musicNoteStrokeIcon = musicNoteStrokeIcon;
  protected readonly fill = fill;
  protected readonly SKIP = SKIP;
  protected readonly arrowCounterClockwiseStrokeIcon = arrowCounterClockwiseStrokeIcon;
  protected readonly arrowClockwiseStrokeIcon = arrowClockwiseStrokeIcon;
  constructor() {
    useOnlyOne(this.audio, () => this.media().playing);
  }
}
