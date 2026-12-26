import { afterRenderEffect, signal, type Signal } from "@angular/core";
import { external } from "@/lib/reactive";

/** Shared parts of the effect components: reduced motion, "is it on the screen" and token colors in canvas. */
/** What a text effect renders as. Keep the real heading level of the page. */
export type TextTag = "span" | "p" | "div" | "h1" | "h2" | "h3" | "h4";

const REDUCE = "(prefers-reduced-motion: reduce)";

/** Whether people asked their device for less motion, read once, for pointer events and the like. */
export const isCalm = () => typeof window !== "undefined" && Boolean(window.matchMedia?.(REDUCE).matches);

function onCalmChange(notify: () => void) {
  const media = window.matchMedia?.(REDUCE);
  media?.addEventListener("change", notify);
  return () => media?.removeEventListener("change", notify);
}

/** The same as a signal, which follows the setting. */
export const useCalm = () => external(onCalmChange, isCalm, false);

/** Whether an element is on the screen. With `once` it stays true from the first time on. */
export function useInView(target: () => Element | null, once: () => boolean = () => true) {
  const seen = signal(false);
  afterRenderEffect((onCleanup) => {
    const element = target();
    const stay = once();
    if (!element) return;
    if (typeof IntersectionObserver === "undefined") {
      const frame = requestAnimationFrame(() => seen.set(true));
      onCleanup(() => cancelAnimationFrame(frame));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      const visible = entries[entries.length - 1].isIntersecting;
      seen.set(visible);
      if (visible && stay) observer.disconnect();
    });
    observer.observe(element);
    onCleanup(() => observer.disconnect());
  });
  return seen;
}

/** A color token as three numbers from 0 to 255, for canvas and WebGL. */
export function tokenColor(element: Element, name: string): [number, number, number] {
  const hex = getComputedStyle(element).getPropertyValue(name).trim();
  const value = parseInt(hex.slice(1, 7), 16);
  return /^#[\da-f]{6}/i.test(hex) ? [value >> 16, (value >> 8) & 255, value & 255] : [128, 128, 128];
}
