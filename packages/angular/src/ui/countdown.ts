import { Component, computed, input, output } from "@angular/core";
import { cn } from "@/lib/cn";
import { external, watch } from "@/lib/reactive";

const LABELS = {
  days: ["day", "days"],
  hours: ["hour", "hours"],
  minutes: ["minute", "minutes"],
  seconds: ["second", "seconds"],
  ended: "Time is up",
} as const;

type Unit = "days" | "hours" | "minutes" | "seconds";

const SECONDS: Record<Unit, number> = { days: 86400, hours: 3600, minutes: 60, seconds: 1 };

// One clock for all countdowns on the page, so they change together.
let now = 0;

let clock: ReturnType<typeof setInterval> | undefined;

const listeners = new Set<() => void>();

const tick = () => {
  now = Date.now();
  listeners.forEach((listener) => listener());
};

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    now = Date.now();
    clock = setInterval(tick, 1000);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) clearInterval(clock);
  };
}

const read = () => {
  // Nobody runs the clock yet: the first countdown on the page starts from the real time.
  if (listeners.size === 0 && Date.now() - now >= 1000) now = Date.now();
  return now;
};

/** A number whose digits roll in when they change. */
@Component({
  selector: "lite-countdown-digits",
  host: { style: "display: contents" },
  template: `
    @for (digit of [...text()]; track (text().length - $index) + '-' + digit; let i = $index) {
      <span class="inline-block animate-digit-in">{{ digit }}</span>
    }
  `,
})
class Digits {
  readonly text = input.required<string>();
}

/**
 * The time left until a moment: a launch, the end of a sale, or a code that runs out. The page from the server shows
 * dashes, because only the browser knows what time it is there.
 */
@Component({
  selector: "[liteCountdown]",
  imports: [Digits],
  host: { "data-slot": "countdown", role: "timer", "[attr.data-ended]": "ended() || undefined", "[class]": "classes()" },
  template: `
    <span
      class="sr-only"
      >{{ left() === null ? '' : ended() ? l().ended : parts().map((part) => part.value + ' ' + part.name).join(' ') }}</span
    >
    <span aria-hidden="true" [class]="cn('inline-flex tabular-nums', variant() === 'boxes' && 'gap-2 sm:gap-3')">
      @for (part of parts(); track part.unit; let i = $index) {
        @if (variant() === "boxes") {
          <span class="flex min-w-16 flex-col items-center gap-1 rounded-lg border border-line bg-bg px-2 py-3 sm:min-w-20">
            <span class="flex overflow-hidden text-h2 text-fg">
              <lite-countdown-digits [text]="part.text"></lite-countdown-digits>
            </span>
            <span class="text-caption text-fg-muted">{{ part.name }}</span>
          </span>
        } @else {
          <span class="flex">
            @if (i > 0) {
              <span>:</span>
            }
            <span class="flex overflow-hidden">
              <lite-countdown-digits [text]="part.text"></lite-countdown-digits>
            </span>
          </span>
        }
      }
    </span>
  `,
})
export class Countdown {
  /** The moment it counts down to. */
  readonly to = input.required<Date | number | string>();
  /** The units to show, from big to small. The first one takes what is left above it. */
  readonly units = input<readonly Unit[]>(["days", "hours", "minutes", "seconds"]);
  /** Big numbers in boxes with their names under them, or one line such as 04:32. */
  readonly variant = input<"boxes" | "inline">("boxes");
  readonly labels = input<Partial<Record<Unit, readonly [one: string, many: string]> & { ended: string }>>();
  /** Once, when it gets to zero. */
  readonly end = output<void>();
  protected readonly l = computed(() => ({ ...LABELS, ...this.labels() }));
  protected readonly time = external<number | null>(subscribe, read, null);
  protected readonly left = computed(() => {
    const time = this.time();
    return time === null ? null : Math.max(0, Math.ceil((new Date(this.to()).getTime() - time) / 1000));
  });
  protected readonly ended = computed(() => this.left() === 0);
  protected readonly parts = computed(() => {
    const left = this.left();
    return this.units().map((unit, i) => {
      // What the units before this one left over.
      const rest = this.units()
        .slice(0, i)
        .reduce((sum, bigger) => sum % SECONDS[bigger], left ?? 0);
      const value = Math.floor(rest / SECONDS[unit]);
      return { unit, value, name: this.l()[unit][value === 1 ? 0 : 1], text: left === null ? "--" : String(value).padStart(2, "0") };
    });
  });
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("inline-flex", this.userClass()));
  protected readonly cn = cn;
  constructor() {
    // A new moment counts from now, not from the last tick.
    watch(() => this.to(), tick);
    watch(this.ended, (now) => {
      if (now) this.end.emit();
    });
  }
}
