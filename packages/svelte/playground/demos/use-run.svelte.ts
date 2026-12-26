export function useRun(from: number, to: number, ms: number) {
  let step = $state(from);
  let running = $state(false);
  $effect(() => {
    if (!running) return;
    const at = step;
    const timer = setTimeout(() => {
      step = at + 1;
      if (at + 1 >= to) running = false;
    }, ms);
    return () => clearTimeout(timer);
  });
  return {
    get step() {
      return step;
    },
    get running() {
      return running;
    },
    start: () => {
      step = 0;
      running = true;
    },
  };
}
const speech = (t: number) => Math.max(0, Math.sin(t * 1.9)) * (0.45 + 0.35 * Math.sin(t * 11) + 0.2 * Math.sin(t * 23));
export function useSpeech(on: () => boolean) {
  let level = $state(0);
  $effect(() => {
    if (!on()) return;
    const start = performance.now();
    const timer = setInterval(() => (level = Math.max(0, Math.min(1, speech((performance.now() - start) / 1000)))), 80);
    return () => clearInterval(timer);
  });
  return {
    get current() {
      return on() ? level : 0;
    },
  };
}
