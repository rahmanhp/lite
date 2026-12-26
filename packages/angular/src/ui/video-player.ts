import {
  afterRenderEffect,
  booleanAttribute,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from "@angular/core";
import {
  captionStrokeIcon,
  fullscreenEnterStrokeIcon,
  fullscreenExitStrokeIcon,
  pauseSolidIcon,
  playSolidIcon,
} from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { elementOf, hostElement, watchDrawn } from "@/lib/reactive";
import { clock } from "./data-utils";
import { IconButton } from "./icon-button";
import { MEDIA_LABELS, SeekBar, SpeedMenu, useMedia, useOnlyOne, VolumeControl } from "./media-controls";
import { Spinner } from "./spinner";

const LABELS = {
  ...MEDIA_LABELS,
  captionsOn: "Show captions",
  captionsOff: "Hide captions",
  fullscreen: "Full screen",
  exitFullscreen: "Exit full screen",
};

const ON_DARK = "text-(--liteds-white) hover:bg-(--liteds-white)/20 focus-visible:outline-(--liteds-white)";

/**
 * A video with controls on top of the picture. They fade while it plays and nothing moves, and come back with the mouse,
 * a tap or a key.
 */
@Component({
  selector: "[liteVideoPlayer]",
  imports: [Icon, IconButton, SeekBar, SpeedMenu, Spinner, VolumeControl],
  host: {
    "[attr.src]": "null",
    "[attr.title]": "null",
    "data-slot": "video-player",
    role: "group",
    "[attr.aria-label]": "ariaLabel() ?? title()",
    "(keydown)": "onKeyDown($event)",
    "(pointermove)": "wake()",
    "(focusin)": "wake()",
    "[class]": "classes()",
  },
  template: `
    <video
      #videoRef
      [attr.src]="src()"
      [attr.poster]="poster()"
      [attr.preload]="preload()"
      [attr.loop]="loop() ? '' : null"
      playsinline
      (click)="toggle()"
      class="size-full object-contain"
    >
      @for (track of captions(); track track.src) {
        <track kind="captions" [attr.src]="track.src" [attr.srclang]="track.language" [attr.label]="track.label" />
      }
    </video>
    @if (media().waiting && media().playing) {
      <svg liteSpinner aria-hidden="true" class="pointer-events-none absolute inset-0 m-auto size-8 text-(--liteds-white)"></svg>
    }
    @if (!started() && !media().failed) {
      <button
        type="button"
        [attr.aria-label]="l().play + ': ' + title()"
        (click)="toggle()"
        class="absolute inset-0 z-10 flex cursor-pointer items-center justify-center -outline-offset-4 focus-visible:outline-(--liteds-white)"
      >
        <span class="flex size-16 items-center justify-center rounded-full bg-material-scrim transition-transform hover:scale-105">
          <svg [liteIcon]="playSolidIcon" class="size-7"></svg>
        </span>
      </button>
    }
    @if (media().failed) {
      <p role="alert" class="absolute inset-0 flex items-center justify-center p-6 text-center text-small">{{ l().error }}</p>
    }
    <div
      [class]="
        cn(
          'absolute inset-x-0 bottom-0 flex flex-col bg-linear-to-t from-(--liteds-neutral-950)/80 to-transparent px-3 pt-10 pb-2 transition-opacity duration-(--duration-slow) focus-within:opacity-100',
          hidden() && 'pointer-events-none opacity-0',
          !started() && 'invisible'
        )
      "
    >
      <div liteSeekBar [media]="media()" [labels]="l()" onDark></div>
      <div class="flex items-center gap-1">
        <button
          liteIconButton
          data-play=""
          size="sm"
          [aria-label]="media().playing ? l().pause : l().play"
          (click)="toggle()"
          [class]="ON_DARK"
        >
          @if (media().playing) {
            <svg [liteIcon]="pauseSolidIcon"></svg>
          } @else {
            <svg [liteIcon]="playSolidIcon"></svg>
          }
        </button>
        <span liteVolumeControl [media]="media()" [labels]="l()" onDark [class]="ON_DARK"></span>
        <span class="mx-1 flex-1 truncate text-caption tabular-nums">{{ clock(media().time) }} / {{ clock(media().duration) }}</span>
        @if (captions().length > 0) {
          <button
            liteIconButton
            size="sm"
            [aria-label]="captioned() ? l().captionsOff : l().captionsOn"
            (click)="toggleCaptions()"
            [class]="cn(ON_DARK, captioned() && 'bg-(--liteds-white)/20')"
          >
            <svg [liteIcon]="captionStrokeIcon"></svg>
          </button>
        }
        <!-- A menu outside the player would be behind a video that fills the screen. -->
        @if (!full()) {
          <button liteSpeedMenu [media]="media()" [labels]="l()" [class]="ON_DARK"></button>
        }
        <button
          liteIconButton
          size="sm"
          [aria-label]="full() ? l().exitFullscreen : l().fullscreen"
          (click)="toggleFull()"
          [class]="ON_DARK"
        >
          @if (full()) {
            <svg [liteIcon]="fullscreenExitStrokeIcon"></svg>
          } @else {
            <svg [liteIcon]="fullscreenEnterStrokeIcon"></svg>
          }
        </button>
      </div>
    </div>
  `,
})
export class VideoPlayer {
  readonly src = input.required<string>();
  /** What the video is, for screen readers and on top of the picture. */
  readonly title = input.required<string>();
  /** The picture before it plays. */
  readonly poster = input<string>();
  /** WebVTT files. Give a video with speech at least one. */
  readonly captions = input<{ src: string; language: string; label: string }[]>([]);
  /** Plays again from the start when it ends. */
  readonly loop = input(false, { transform: booleanAttribute });
  readonly preload = input<"none" | "metadata" | "auto">("metadata");
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  private pressed = false;
  private readonly box = hostElement<HTMLDivElement>();
  private readonly videoRef = viewChild<unknown, ElementRef<HTMLVideoElement>>("videoRef", { read: ElementRef });
  protected readonly video = elementOf(this.videoRef);
  protected readonly media = useMedia(this.video);
  protected readonly awake = signal(true);
  protected readonly full = signal(false);
  protected readonly captioned = signal(false);
  protected readonly started = signal(false);
  private timer: ReturnType<typeof setTimeout> | undefined;
  protected wake() {
    this.awake.set(true);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.awake.set(false), 2500);
  }
  protected readonly toggle = () => {
    this.pressed = !this.started();
    this.started.set(true);
    this.wake();
    this.media().toggle();
  };
  protected readonly toggleFull = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (this.box?.requestFullscreen) this.box.requestFullscreen().catch(() => undefined);
    // iPhones only let the video itself fill the screen.
    else (this.video() as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null)?.webkitEnterFullscreen?.();
  };
  protected readonly toggleCaptions = () => {
    const tracks = Array.from(this.video()?.textTracks ?? []);
    tracks.forEach((track, i) => (track.mode = !this.captioned() && i === 0 ? "showing" : "hidden"));
    this.captioned.set(!this.captioned());
  };
  protected onKeyDown(event: KeyboardEvent) {
    this.wake();
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    // Space and Enter press the button that has the focus.
    const onButton = (event.target as HTMLElement).tagName === "BUTTON" && event.key === " ";
    const keys: Record<string, () => void> = {
      " ": this.toggle,
      k: this.toggle,
      ArrowLeft: () => this.media().skip(-5),
      ArrowRight: () => this.media().skip(5),
      m: this.media().toggleMute,
      f: this.toggleFull,
      ...(this.captions().length > 0 && { c: this.toggleCaptions }),
    };
    const run = keys[event.key];
    if (!run || onButton || !(event.currentTarget as Element).contains(event.target as Node)) return;
    event.preventDefault();
    run();
  }
  protected readonly hidden = computed(() => this.media().playing && !this.awake());
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "group/video @container relative isolate aspect-16/9 w-full overflow-hidden rounded-lg bg-(--liteds-neutral-950) text-left text-(--liteds-white) [&:fullscreen]:rounded-none",
      this.hidden() && "cursor-none",
      this.userClass(),
    ),
  );
  protected readonly playSolidIcon = playSolidIcon;
  protected readonly cn = cn;
  protected readonly ON_DARK = ON_DARK;
  protected readonly pauseSolidIcon = pauseSolidIcon;
  protected readonly clock = clock;
  protected readonly captionStrokeIcon = captionStrokeIcon;
  protected readonly fullscreenExitStrokeIcon = fullscreenExitStrokeIcon;
  protected readonly fullscreenEnterStrokeIcon = fullscreenEnterStrokeIcon;
  constructor() {
    useOnlyOne(this.video, () => this.media().playing);
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
    afterRenderEffect((onCleanup) => {
      const change = () => this.full.set(document.fullscreenElement === this.box && this.box !== null);
      document.addEventListener("fullscreenchange", change);
      onCleanup(() => document.removeEventListener("fullscreenchange", change));
    });
    // The large play button goes away after the first press: the focus moves on to the one in the bar, or the keys would stop.
    watchDrawn(this.started, () => {
      if (this.pressed) this.box?.querySelector<HTMLElement>("[data-play]")?.focus({ preventScroll: true });
      this.pressed = false;
    });
  }
}
