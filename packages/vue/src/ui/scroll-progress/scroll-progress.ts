import { type MaybeRefOrGetter, ref, toValue, watchPostEffect } from "vue";

export const LABELS = { progress: "Reading progress", top: "Back to top" };

/**
 * How far the page, or the scroll area in `target`, is scrolled: from 0 to 1. A template ref that is still `null` waits
 * for its element; no target at all means the page.
 */
export function useScrollProgress(target?: MaybeRefOrGetter<HTMLElement | null | undefined>) {
  const progress = ref(0);
  watchPostEffect((onCleanup) => {
    const element = toValue(target);
    if (element === null) return;
    const area = element ?? document.documentElement;
    const from: HTMLElement | Window = element ?? window;
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const room = area.scrollHeight - area.clientHeight;
        progress.value = room > 0 ? Math.max(0, Math.min(1, area.scrollTop / room)) : 0;
      });
    };
    measure();
    from.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    onCleanup(() => {
      cancelAnimationFrame(frame);
      from.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    });
  });
  return progress;
}

export const RADIUS = 20;

export const ROUND = 2 * Math.PI * RADIUS;
