import { afterRenderEffect, booleanAttribute, Component, computed, input, output, signal } from "@angular/core";
import { cancelStrokeIcon, checkStrokeIcon, microphoneStrokeIcon, warningCircleStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { hostElement, range, watchDrawn } from "@/lib/reactive";
import { useAudioLevel } from "./audio-level";
import { IconButton } from "./icon-button";
import { Spinner } from "./spinner";

const LABELS = {
  start: "Start talking",
  cancel: "Cancel recording",
  finish: "Finish recording",
  listening: "Listening",
  processing: "Writing down what you said",
  error: "The microphone is off. Allow it in the settings of your browser.",
  retry: "Try again",
};

const BARS = 48;

/** A new bar every 80 ms: about four seconds of voice on screen. */
const STEP = 80;

@Component({
  selector: "[liteVoiceInputTimer]",
  host: { role: "timer", class: "shrink-0 text-caption text-fg-muted tabular-nums" },
  template: ` {{ Math.floor(seconds() / 60) }}:{{ String(seconds() % 60).padStart(2, "0") }} `,
})
class Timer {
  protected readonly seconds = signal(0);
  protected readonly Math = Math;
  protected readonly String = String;
  constructor() {
    afterRenderEffect((onCleanup) => {
      const start = Date.now();
      const timer = setInterval(() => this.seconds.set(Math.floor((Date.now() - start) / 1000)), 250);
      onCleanup(() => clearInterval(timer));
    });
  }
}

/** The last seconds of the voice as bars, newest on the right. Drawn outside Angular, one style change per bar. */
@Component({
  selector: "[liteVoiceInputWaveform]",
  host: { "aria-hidden": "true", class: "flex h-7 min-w-0 flex-1 items-center justify-end gap-0.5 overflow-hidden" },
  template: `
    @for (_ of range(BARS); track $index; let i = $index) {
      <span
        class="h-full w-0.5 shrink-0 rounded-full bg-link transition-transform duration-(--duration-fast)"
        [style]="{ transform: 'scaleY(0.1)', opacity: 0.3 + (0.7 * i) / BARS }"
      ></span>
    }
  `,
})
class Waveform {
  readonly stream = input<MediaStream | null>();
  readonly level = input<number>();
  private readonly root = hostElement<HTMLSpanElement>();
  private now = 0;
  protected readonly BARS = BARS;
  protected readonly range = range;
  constructor() {
    useAudioLevel(
      () => this.stream(),
      (value) => {
        this.now = value;
      },
    );
    afterRenderEffect(() => {
      const level = this.level();
      if (level !== undefined) this.now = level;
    });
    afterRenderEffect((onCleanup) => {
      const levels = new Array<number>(BARS).fill(0);
      const timer = setInterval(() => {
        levels.shift();
        levels.push(this.now);
        const bars = this.root?.children;
        if (bars) levels.forEach((value, i) => ((bars[i] as HTMLElement).style.transform = `scaleY(${Math.max(0.1, value)})`));
      }, STEP);
      onCleanup(() => clearInterval(timer));
    });
  }
}

/**
 * Talk instead of type. One round button; while it listens it grows into a bar with the voice, the time, Cancel and
 * Finish, then a spinner while the words are written down. Escape cancels. You start the microphone, it shows the state.
 */
@Component({
  selector: "[liteVoiceInput]",
  imports: [Icon, IconButton, Spinner, Timer, Waveform],
  host: {
    "data-slot": "voice-input",
    "[attr.data-status]": "status()",
    role: "group",
    "[attr.aria-label]":
      "ariaLabel() ?? (status() === 'listening' ? l().listening : status() === 'processing' ? l().processing : l().start)",
    "[attr.tabindex]": "tabindex() ?? -1",
    "(keydown)": "onDivKeydown($event)",
    "[class]": "classes()",
  },
  template: `
    <div
      [class]="
        cn(
          'flex h-11 shrink-0 items-center overflow-hidden rounded-full transition-[width,background-color] duration-(--duration-spring-snappy) ease-spring-snappy',
          bar() ? 'w-full max-w-100 shrink bg-muted' : 'w-11'
        )
      "
    >
      @if (bar()) {
        <div class="flex w-full min-w-0 animate-fade-in items-center gap-3 px-1.5">
          @if (listening()) {
            <button liteIconButton size="sm" [aria-label]="l().cancel" (click)="onCancel()?.()" class="rounded-full hover:bg-line">
              <svg [liteIcon]="cancelStrokeIcon"></svg>
            </button>
            <span liteVoiceInputWaveform [stream]="stream()" [level]="level()"></span>
            <span liteVoiceInputTimer></span>
            <button
              liteIconButton
              size="sm"
              variant="primary"
              data-main=""
              [aria-label]="l().finish"
              (click)="onFinish()?.()"
              class="rounded-full"
            >
              <svg [liteIcon]="checkStrokeIcon"></svg>
            </button>
          } @else {
            <span class="flex items-center gap-2.5 px-2.5 text-small text-fg-muted">
              <svg liteSpinner [size]="16" class="[&_circle]:stroke-line-strong"></svg>&ngsp;{{ l().processing }}</span
            >
          }
        </div>
      } @else {
        <button
          liteIconButton
          size="lg"
          variant="primary"
          data-main=""
          [aria-label]="status() === 'error' ? l().retry : l().start"
          [attr.disabled]="disabled() ? '' : null"
          (click)="onIconButtonClick()"
          class="rounded-full"
        >
          <svg [liteIcon]="microphoneStrokeIcon"></svg>
        </button>
      }
    </div>
    @if (status() === "error") {
      <p class="flex min-w-0 items-start gap-1.5 text-small text-danger">
        <svg [liteIcon]="warningCircleStrokeIcon" class="mt-0.5 size-4 shrink-0"></svg>&ngsp;{{ error() ?? l().error }}
      </p>
    }
    <span role="status" class="sr-only">{{
      listening() ? l().listening : processing() ? l().processing : status() === "error" ? (error() ?? l().error) : ""
    }}</span>
  `,
})
export class VoiceInput {
  readonly status = input<"idle" | "listening" | "processing" | "error">("idle");
  /** The microphone, from `getUserMedia`. The bars follow the voice. */
  readonly stream = input<MediaStream | null>();
  /** The loudness from 0 to 1, when you measure it yourself. */
  readonly level = input<number>();
  /** Stops and throws the recording away. */
  readonly onCancel = input<(() => void) | undefined>();
  /** Stops and keeps the recording. */
  readonly onFinish = input<(() => void) | undefined>();
  /** The line for an error. */
  readonly error = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly labels = input<Partial<typeof LABELS>>();
  readonly start = output<void>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  private readonly root = hostElement<HTMLDivElement>();
  private used = false;
  protected readonly listening = computed(() => this.status() === "listening");
  protected readonly processing = computed(() => this.status() === "processing");
  protected readonly bar = computed(() => this.listening() || this.processing());
  protected onDivKeydown(event: KeyboardEvent) {
    if (event.key !== "Escape" || !this.listening()) return;
    event.stopPropagation();
    this.onCancel()?.();
  }
  protected onIconButtonClick() {
    this.used = true;
    this.start.emit();
  }
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" });
  readonly tabindex = input<string>(undefined, { alias: "tabindex" });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("flex w-full items-center gap-2.5 outline-none", this.userClass()));
  protected readonly cn = cn;
  protected readonly cancelStrokeIcon = cancelStrokeIcon;
  protected readonly checkStrokeIcon = checkStrokeIcon;
  protected readonly microphoneStrokeIcon = microphoneStrokeIcon;
  protected readonly warningCircleStrokeIcon = warningCircleStrokeIcon;
  constructor() {
    // The buttons change with the state: the focus goes to Finish, and back to the microphone at the end.
    watchDrawn(
      () => this.status(),
      () => {
        const status = this.status();
        if (!this.used) return;
        if (status === "processing") this.root?.focus({ preventScroll: true });
        else this.root?.querySelector<HTMLElement>("[data-main]")?.focus({ preventScroll: true });
        if (status !== "listening" && status !== "processing") this.used = false;
      },
    );
  }
}
