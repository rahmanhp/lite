export const LABELS = {
  days: ["day", "days"],
  hours: ["hour", "hours"],
  minutes: ["minute", "minutes"],
  seconds: ["second", "seconds"],
  ended: "Time is up",
} as const;

export type Unit = "days" | "hours" | "minutes" | "seconds";

export const SECONDS: Record<Unit, number> = { days: 86400, hours: 3600, minutes: 60, seconds: 1 };

// One clock for all countdowns on the page, so they change together.
export let now = 0;

export let clock: ReturnType<typeof setInterval> | undefined;

export const listeners = new Set<() => void>();

export const tick = () => {
  now = Date.now();
  listeners.forEach((listener) => listener());
};

export function subscribe(listener: () => void) {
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

export const read = () => {
  // Nobody runs the clock yet: the first countdown on the page starts from the real time.
  if (listeners.size === 0 && Date.now() - now >= 1000) now = Date.now();
  return now;
};
