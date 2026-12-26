import { booleanAttribute, Component, computed, inject, input, signal, type Signal } from "@angular/core";
import { gaugeStrokeIcon, speakerHighStrokeIcon, speakerLowStrokeIcon, speakerSlashStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { Portal } from "@/lib/overlay";
import { watch, passClass } from "@/lib/reactive";
import { clock } from "./data-utils";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./dropdown-menu";
import { IconButton, iconButtonVariants } from "./icon-button";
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

export function useMedia(element: Signal<HTMLMediaElement | null>) {
  const state = signal({
    playing: false,
    time: 0,
    duration: 0,
    buffered: 0,
    muted: false,
    volume: 1,
    rate: 1,
    waiting: false,
    failed: false,
  });
  // The element is the source of truth: every event reads its state again.
  const read = () => {
    const media = element();
    if (!media) return;
    const { buffered, duration } = media;
    state.set({
      ...state(),
      playing: !media.paused && !media.ended,
      time: media.currentTime,
      duration: Number.isFinite(duration) ? duration : 0,
      buffered: buffered.length ? buffered.end(buffered.length - 1) : 0,
      muted: media.muted || media.volume === 0,
      volume: media.volume,
      rate: media.playbackRate,
      failed: Boolean(media.error),
    });
  };
  watch(
    element,
    (media, _, onCleanup) => {
      // The element of a page made on the server has nothing to play.
      if (!media?.buffered) return;
      const events = [
        "play",
        "pause",
        "ended",
        "timeupdate",
        "seeked",
        "durationchange",
        "loadedmetadata",
        "progress",
        "volumechange",
        "ratechange",
        "error",
        "emptied",
      ];
      const wait = () => state.set({ ...state(), waiting: true });
      const resume = () => state.set({ ...state(), waiting: false });
      for (const name of events) media.addEventListener(name, read);
      media.addEventListener("waiting", wait);
      for (const name of ["playing", "canplay", "pause", "error"]) media.addEventListener(name, resume);
      // The file may have loaded before this ran.
      read();
      onCleanup(() => {
        for (const name of events) media.removeEventListener(name, read);
        media.removeEventListener("waiting", wait);
        for (const name of ["playing", "canplay", "pause", "error"]) media.removeEventListener(name, resume);
      });
    },
    true,
  );

  const toggle = () => {
    const media = element();
    if (!media) return;
    // A browser may refuse to play; the button then simply stays on Play.
    if (media.paused) media.play()?.catch(() => undefined);
    else media.pause();
  };
  const seek = (time: number) => {
    const media = element();
    if (!media || !Number.isFinite(media.duration)) return;
    media.currentTime = Math.min(media.duration, Math.max(0, time));
    read();
  };
  const skip = (seconds: number) => seek((element()?.currentTime ?? 0) + seconds);
  const setVolume = (volume: number) => {
    const media = element();
    if (!media) return;
    media.volume = Math.min(1, Math.max(0, volume));
    media.muted = volume <= 0;
  };
  const toggleMute = () => {
    const media = element();
    if (!media) return;
    if (media.volume === 0) media.volume = 0.5;
    else media.muted = !media.muted;
  };
  const setRate = (rate: number) => {
    const media = element();
    if (media) media.playbackRate = rate;
  };
  return computed(() => ({ ...state(), toggle, seek, skip, setVolume, toggleMute, setRate }));
}

export type Media = ReturnType<ReturnType<typeof useMedia>>;

const RATES = [0.5, 0.75, 1, 1.25, 1.5, 2];

/** Pauses the other players on the page when one starts. */
export function useOnlyOne(element: Signal<HTMLMediaElement | null>, playing: () => boolean) {
  watch(playing, (now) => {
    if (!now) return;
    for (const other of document.querySelectorAll<HTMLMediaElement>("[data-slot=audio-player] audio, [data-slot=video-player] video")) {
      if (other !== element()) other.pause();
    }
  });
}

/** Where the media is, as a native slider on top of a bar, or of the shape of the sound. */
@Component({
  selector: "[liteSeekBar]",
  host: { "[class]": "classes()" },
  template: `
    @let peaks = this.peaks();
    @if (peaks) {
      <span aria-hidden="true" class="flex size-full items-center gap-px">
        @for (peak of peaks; track $index; let i = $index) {
          <span
            [class]="
              cn('min-w-px flex-1 rounded-full transition-colors', (i + 0.5) / peaks.length <= share() ? played() : 'bg-line-strong')
            "
            [style]="{ height: Math.max(8, peak * 100) + '%' }"
          ></span>
        }
      </span>
    } @else {
      <span
        aria-hidden="true"
        [class]="
          cn(
            'relative h-1 w-full overflow-hidden rounded-full transition-[height] group-hover/seek:h-1.5',
            onDark() ? 'bg-(--liteds-white)/30' : 'bg-muted'
          )
        "
      >
        <span
          [class]="cn('absolute inset-y-0 left-0', onDark() ? 'bg-(--liteds-white)/40' : 'bg-line-strong')"
          [style]="{ width: (timeDuration().duration ? (timeDuration().buffered / timeDuration().duration) * 100 : 0) + '%' }"
        ></span>
        <span [class]="cn('absolute inset-y-0 left-0 rounded-full', played())" [style]="{ width: share() * 100 + '%' }"></span>
      </span>
      <span
        aria-hidden="true"
        [class]="
          cn(
            'absolute size-3 -translate-x-1/2 rounded-full opacity-0 shadow-sm transition-opacity group-hover/seek:opacity-100 group-has-[input:focus-visible]/seek:opacity-100',
            played()
          )
        "
        [style]="{ left: share() * 100 + '%' }"
      ></span>
    }
    <!-- A step of the browser would be a hundredth of the file: five seconds is easier to follow. -->
    <input
      type="range"
      min="0"
      [attr.max]="timeDuration().duration || 1"
      step="any"
      [value]="Math.min(timeDuration().time, timeDuration().duration || 1)"
      [attr.disabled]="!timeDuration().duration ? '' : null"
      [attr.aria-label]="labels().seek"
      [attr.aria-valuetext]="fill(labels().position, { at: clock(timeDuration().time), total: clock(timeDuration().duration) })"
      (input)="media().seek(Number($any($event.target).value))"
      (keydown)="onInputKeydown($event)"
      class="absolute inset-0 m-0 size-full cursor-pointer appearance-none opacity-0 disabled:cursor-default"
    />
  `,
})
export class SeekBar {
  readonly media = input.required<Media>();
  readonly labels = input.required<MediaLabels>();
  readonly peaks = input<number[]>();
  readonly onDark = input(false, { transform: booleanAttribute });
  protected readonly timeDuration = computed(() => this.media());
  protected readonly share = computed(() => (this.timeDuration().duration ? this.timeDuration().time / this.timeDuration().duration : 0));
  protected readonly played = computed(() => (this.onDark() ? "bg-(--liteds-white)" : "bg-primary"));
  protected onInputKeydown(event: KeyboardEvent) {
    const move = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -30, PageUp: 30 }[event.key];
    if (move === undefined) return;
    event.preventDefault();
    event.stopPropagation();
    this.media().skip(move);
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn(
      "group/seek relative flex min-w-0 flex-1 items-center rounded-sm has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2",
      this.onDark() ? "has-[input:focus-visible]:outline-(--liteds-white)" : "has-[input:focus-visible]:outline-ring",
      this.peaks() ? "h-10" : "h-5",
      this.userClass(),
    ),
  );
  protected readonly cn = cn;
  protected readonly Math = Math;
  protected readonly fill = fill;
  protected readonly clock = clock;
  protected readonly Number = Number;
}

/** How fast it plays, in a menu. */
@Component({
  selector: "button[liteSpeedMenu]",
  imports: [DropdownMenuContent, DropdownMenuItem, Icon, Portal],
  host: {
    type: "button",
    "data-slot": "icon-button",
    "[attr.aria-label]": "ariaLabel() ?? fill(labels().speed, { rate: media().rate })",
    "[class]": "classes()",
  },
  hostDirectives: [DropdownMenu, DropdownMenuTrigger],
  template: `
    @if (media().rate === 1) {
      <svg [liteIcon]="gaugeStrokeIcon"></svg>
    } @else {
      <span class="text-caption font-semibold tabular-nums">{{ media().rate }}×</span>
    }

    <div *litePortal liteDropdownMenuContent align="end" side="top" class="min-w-24">
      @for (rate of RATES; track rate) {
        <div
          liteDropdownMenuItem
          role="menuitemradio"
          [aria-checked]="rate === media().rate"
          (select)="media().setRate(rate)"
          [class]="cn('tabular-nums', rate === media().rate && 'font-semibold text-link')"
        >
          {{ rate }}×
        </div>
      }
    </div>
  `,
})
export class SpeedMenu {
  protected readonly dropdownMenu = inject(DropdownMenu);
  readonly media = input.required<Media>();
  readonly labels = input.required<MediaLabels>();
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn(iconButtonVariants({ size: "sm" }), "w-auto min-w-8 px-1.5", this.userClass()));
  protected readonly fill = fill;
  protected readonly gaugeStrokeIcon = gaugeStrokeIcon;
  protected readonly RATES = RATES;
  protected readonly cn = cn;
}

/** Mute, with a volume bar next to it where there is a mouse (phones set the volume with their own buttons). */
@Component({
  selector: "[liteVolumeControl]",
  imports: [Icon, IconButton],
  template: `
    <button
      liteIconButton
      size="sm"
      [aria-label]="media().muted ? labels().unmute : labels().mute"
      (click)="media().toggleMute()"
      [class]="userClass()"
    >
      <svg [liteIcon]="Icon()"></svg>
    </button>
    <span
      [class]="
        cn(
          'relative hidden h-5 w-16 items-center rounded-sm has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 @min-[30rem]:pointer-fine:flex',
          onDark() ? 'has-[input:focus-visible]:outline-(--liteds-white)' : 'has-[input:focus-visible]:outline-ring'
        )
      "
    >
      <span aria-hidden="true" [class]="cn('h-1 w-full overflow-hidden rounded-full', onDark() ? 'bg-(--liteds-white)/30' : 'bg-muted')">
        <span
          [class]="cn('block h-full rounded-full', onDark() ? 'bg-(--liteds-white)' : 'bg-primary')"
          [style]="{ width: level() * 100 + '%' }"
        ></span>
      </span>
      <input
        type="range"
        min="0"
        max="1"
        [attr.step]="0.05"
        [value]="level()"
        [attr.aria-label]="labels().volume"
        [attr.aria-valuetext]="Math.round(level() * 100) + '%'"
        (input)="media().setVolume(Number($any($event.target).value))"
        (keydown)="$event.stopPropagation()"
        class="absolute inset-0 m-0 size-full cursor-pointer appearance-none opacity-0"
      />
    </span>
  `,
})
export class VolumeControl {
  readonly media = input.required<Media>();
  readonly labels = input.required<MediaLabels>();
  readonly onDark = input(false, { transform: booleanAttribute });
  protected readonly level = computed(() => (this.media().muted ? 0 : this.media().volume));
  protected readonly Icon = computed(() =>
    this.level() === 0 ? speakerSlashStrokeIcon : this.level() < 0.5 ? speakerLowStrokeIcon : speakerHighStrokeIcon,
  );
  readonly userClass = input("", { alias: "class" });
  protected readonly cn = cn;
  protected readonly Math = Math;
  protected readonly Number = Number;
  constructor() {
    passClass("flex shrink-0 items-center");
  }
}
