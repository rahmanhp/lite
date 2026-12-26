import { Component, computed, ElementRef, input, signal, viewChild } from "@angular/core";
import { arrowDownStrokeIcon } from "@liteds/icons-angular";
import { cn } from "@/lib/cn";
import { Icon } from "@/lib/icon";
import { elementOf, watchDrawn } from "@/lib/reactive";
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
@Component({
  selector: "[liteTranscriptWords]",
  template: `
    @for (word of words(); track $index; let i = $index) {
      <span [class]="cn('transition-colors duration-(--duration-slow)', starts()[i] < said() ? 'text-fg' : 'text-fg-muted')">{{
        word
      }}</span>
    }
  `,
})
class Words {
  readonly segment = input.required<TranscriptSegment>();
  readonly time = input.required<number>();
  protected readonly words = computed(() => this.segment().text.split(/(?<=\s)/));
  protected readonly length = computed(() => this.segment().text.length || 1);
  // Without times per word, each word takes as long as its share of the letters.
  protected readonly said = computed(
    () => ((this.time() - this.segment().start) / Math.max(0.1, this.segment().end - this.segment().start)) * this.length(),
  );
  /** Where each word starts, in letters. */
  protected readonly starts = computed(() => this.words().map((_, i) => this.words().slice(0, i).join("").length));
  protected readonly cn = cn;
}

/**
 * What was said, by whom and when. With a recording, it lights up the words as they play, scrolls along, and plays from
 * any line. Live, new lines come in at the end and words that can still change are muted.
 */
@Component({
  selector: "[liteTranscript]",
  imports: [Button, Icon, Words],
  host: { "data-slot": "transcript", "[class]": "classes()" },
  template: `
    <!-- Only a scroll by the reader stops following, not the one this component starts. -->
    <div
      #viewRef
      [attr.role]="live() ? 'log' : 'region'"
      [attr.aria-label]="l().transcript"
      tabindex="0"
      (wheel)="following.set(false)"
      (touchmove)="following.set(false)"
      (keydown)="onDivKeydown($event)"
      class="relative max-h-90 min-h-0 flex-1 overflow-y-auto p-2 focus-visible:-outline-offset-2"
    >
      @for (segment of segments(); track segment.id; let i = $index) {
        <div
          [attr.data-segment]="segment.id"
          [attr.data-playing]="(!live() && segment.id === id()) || undefined"
          [class]="cn('flex animate-message-in gap-2', segments()[i - 1]?.speaker !== segment.speaker && i > 0 && 'mt-3')"
        >
          <span
            aria-hidden="true"
            [class]="
              cn(
                'mt-1 flex size-7 shrink-0 items-center justify-center rounded-full text-caption font-medium',
                segments()[i - 1]?.speaker !== segment.speaker ? TONES[speakers().indexOf(segment.speaker) % TONES.length] : 'h-0'
              )
            "
          >
            @if (segments()[i - 1]?.speaker !== segment.speaker) {
              {{ segment.speaker.charAt(0).toUpperCase() }}
            }
          </span>
          <div class="min-w-0 flex-1">
            @if (segments()[i - 1]?.speaker !== segment.speaker) {
              <p class="px-2 pt-1 text-caption font-medium text-fg">{{ segment.speaker }}</p>
            }
            @if (onSeek()) {
              <button
                type="button"
                [attr.aria-current]="(!live() && segment.id === id()) || undefined"
                [attr.title]="l().play(formatTime(segment.start))"
                (click)="onSeek()?.(segment.start); following.set(true)"
                [class]="
                  cn(
                    'flex w-full gap-3 rounded-md px-2 py-1.5 text-left transition-colors',
                    'cursor-pointer hover:bg-surface focus-visible:-outline-offset-2',
                    !live() && segment.id === id() && 'bg-surface'
                  )
                "
              >
                <span class="flex min-w-0 flex-1 flex-col">
                  <span [class]="cn('text-small', segment.interim || (!live() && segment.start > at()) ? 'text-fg-muted' : 'text-fg')">
                    @if (!live() && segment.id === id()) {
                      <span liteTranscriptWords [segment]="segment" [time]="at()"></span>
                    } @else {
                      {{ segment.text }}
                    }
                    @if (segment.interim) {
                      <span aria-hidden="true" class="ml-1 inline-block h-3.5 w-0.5 animate-blink bg-link align-middle"></span>
                    }
                  </span>
                </span>
                <span class="shrink-0 pt-0.5 text-caption text-fg-muted tabular-nums">{{ formatTime(segment.start) }}</span>
              </button>
            } @else {
              <div
                [class]="
                  cn('flex w-full gap-3 rounded-md px-2 py-1.5 text-left transition-colors', !live() && segment.id === id() && 'bg-surface')
                "
              >
                <span class="flex min-w-0 flex-1 flex-col">
                  <span [class]="cn('text-small', segment.interim || (!live() && segment.start > at()) ? 'text-fg-muted' : 'text-fg')">
                    @if (!live() && segment.id === id()) {
                      <span liteTranscriptWords [segment]="segment" [time]="at()"></span>
                    } @else {
                      {{ segment.text }}
                    }
                    @if (segment.interim) {
                      <span aria-hidden="true" class="ml-1 inline-block h-3.5 w-0.5 animate-blink bg-link align-middle"></span>
                    }
                  </span>
                </span>
                <span class="shrink-0 pt-0.5 text-caption text-fg-muted tabular-nums">{{ formatTime(segment.start) }}</span>
              </div>
            }
          </div>
        </div>
      }
    </div>
    @if (!following()) {
      <button
        liteButton
        size="sm"
        variant="secondary"
        (click)="onButtonClick()"
        class="absolute bottom-3 left-1/2 -translate-x-1/2 animate-spring-in rounded-full shadow-md"
      >
        <svg [liteIcon]="arrowDownStrokeIcon"></svg>{{ l().follow }}
      </button>
    }
  `,
})
export class Transcript {
  readonly segments = input.required<TranscriptSegment[]>();
  /** Where the recording is, in seconds. Lights up the words up to here. Leave it out for a live transcript. */
  readonly time = input<number>();
  /** Makes every segment a button that plays from there. */
  readonly onSeek = input<((time: number) => void) | undefined>();
  readonly labels = input<Partial<typeof LABELS>>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  private readonly viewRef = viewChild<unknown, ElementRef<HTMLDivElement>>("viewRef", { read: ElementRef });
  protected readonly view = elementOf(this.viewRef);
  protected readonly following = signal(true);
  protected readonly live = computed(() => this.time() === undefined);
  protected readonly speakers = computed(() => [...new Set(this.segments().map((segment) => segment.speaker))]);
  protected readonly at = computed(() => this.time() ?? 0);
  protected readonly now = computed(() =>
    this.live()
      ? this.segments()[this.segments().length - 1]
      : (this.segments()
          .filter((segment) => segment.start <= this.at())
          .at(-1) ?? this.segments()[0]),
  );
  protected readonly length = computed(() => this.now()?.text.length);
  protected scroll(id: string | undefined) {
    const el = this.view();
    const row = id === undefined ? null : el?.querySelector<HTMLElement>(`[data-segment="${CSS.escape(id)}"]`);
    if (!el || !row) return;
    const top = this.live() ? el.scrollHeight : row.offsetTop - (el.clientHeight - row.offsetHeight) / 2;
    el.scrollTo?.({ top, behavior: calm() ? "auto" : "smooth" });
  }
  protected readonly id = computed(() => this.now()?.id);
  protected onDivKeydown(event: KeyboardEvent) {
    if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(event.key)) this.following.set(false);
  }
  protected onButtonClick() {
    this.following.set(true);
    this.view()?.focus({ preventScroll: true });
  }
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() =>
    cn("relative flex w-full flex-col overflow-hidden rounded-lg border border-line bg-bg text-left", this.userClass()),
  );
  protected readonly cn = cn;
  protected readonly TONES = TONES;
  protected readonly formatTime = formatTime;
  protected readonly arrowDownStrokeIcon = arrowDownStrokeIcon;
  constructor() {
    // `length`: a live line grows while people talk.
    watchDrawn(
      () => [this.following(), this.id(), this.length()] as const,
      () => {
        if (this.following()) this.scroll(this.id());
      },
      true,
    );
  }
}
