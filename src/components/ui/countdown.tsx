"use client";

import { useEffect, useLayoutEffect, useRef, useSyncExternalStore, type ComponentProps } from "react";
import { cn } from "@/lib/cn";

const LABELS = {
  days: ["day", "days"],
  hours: ["hour", "hours"],
  minutes: ["minute", "minutes"],
  seconds: ["second", "seconds"],
  ended: "Time is up",
} as const;

type Unit = "days" | "hours" | "minutes" | "seconds";
const SECONDS: Record<Unit, number> = { days: 86400, hours: 3600, minutes: 60, seconds: 1 };

export type CountdownProps = Omit<ComponentProps<"div">, "children"> & {
  /** The moment it counts down to. */
  to: Date | number | string;
  /** The units to show, from big to small. The first one takes what is left above it. */
  units?: readonly Unit[];
  /** Big numbers in boxes with their names under them, or one line such as 04:32. */
  variant?: "boxes" | "inline";
  /** Called once when it gets to zero. */
  onEnd?: () => void;
  labels?: Partial<Record<Unit, readonly [one: string, many: string]> & { ended: string }>;
};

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
function Digits({ text }: { text: string }) {
  return [...text].map((digit, i) => (
    <span key={`${text.length - i}-${digit}`} className="inline-block animate-digit-in">
      {digit}
    </span>
  ));
}

/**
 * The time left until a moment: a launch, the end of a sale, or a code that runs out. The page from the server shows
 * dashes, because only the browser knows what time it is there.
 */
export function Countdown({ to, units = ["days", "hours", "minutes", "seconds"], variant = "boxes", onEnd, labels, className, ...props }: CountdownProps) {
  const l = { ...LABELS, ...labels };
  const time = useSyncExternalStore<number | null>(subscribe, read, () => null);
  const left = time === null ? null : Math.max(0, Math.ceil((new Date(to).getTime() - time) / 1000));
  const ended = left === 0;

  // A new moment counts from now, not from the last tick.
  useLayoutEffect(tick, [to]);

  const report = useRef(onEnd);
  useEffect(() => {
    report.current = onEnd;
  });
  useEffect(() => {
    if (ended) report.current?.();
  }, [ended]);

  const parts = units.map((unit, i) => {
    // What the units before this one left over.
    const rest = units.slice(0, i).reduce((sum, bigger) => sum % SECONDS[bigger], left ?? 0);
    const value = Math.floor(rest / SECONDS[unit]);
    return { unit, value, name: l[unit][value === 1 ? 0 : 1], text: left === null ? "--" : String(value).padStart(2, "0") };
  });

  return (
    <div data-slot="countdown" role="timer" data-ended={ended || undefined} className={cn("inline-flex", className)} {...props}>
      <span className="sr-only">{left === null ? "" : ended ? l.ended : parts.map((part) => `${part.value} ${part.name}`).join(" ")}</span>
      <span aria-hidden="true" className={cn("inline-flex tabular-nums", variant === "boxes" && "gap-2 sm:gap-3")}>
        {parts.map((part, i) =>
          variant === "boxes" ? (
            <span key={part.unit} className="flex min-w-16 flex-col items-center gap-1 rounded-lg border border-line bg-bg px-2 py-3 sm:min-w-20">
              <span className="flex overflow-hidden text-h2 text-fg">
                <Digits text={part.text} />
              </span>
              <span className="text-caption text-fg-muted">{part.name}</span>
            </span>
          ) : (
            <span key={part.unit} className="flex">
              {i > 0 && <span>:</span>}
              <span className="flex overflow-hidden">
                <Digits text={part.text} />
              </span>
            </span>
          ),
        )}
      </span>
    </div>
  );
}
