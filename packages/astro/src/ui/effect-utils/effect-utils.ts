/** Shared parts of the effect components: reduced motion, "is it on the screen" and token colors in canvas. */

/** What a text effect renders as. Keep the real heading level of the page. */
export type TextTag = "span" | "p" | "div" | "h1" | "h2" | "h3" | "h4";
export const REDUCE = "(prefers-reduced-motion: reduce)";
/** Whether people asked their device for less motion, read once, for pointer events and the like. */
export const isCalm = () => typeof window !== "undefined" && Boolean(window.matchMedia?.(REDUCE).matches);
export function onCalmChange(notify: () => void) {
  const media = window.matchMedia?.(REDUCE);
  media?.addEventListener("change", notify);
  return () => media?.removeEventListener("change", notify);
}
/** A color token as three numbers from 0 to 255, for canvas and WebGL. */
export function tokenColor(element: Element, name: string): [number, number, number] {
  const hex = getComputedStyle(element).getPropertyValue(name).trim();
  const value = parseInt(hex.slice(1, 7), 16);
  return /^#[\da-f]{6}/i.test(hex) ? [value >> 16, (value >> 8) & 255, value & 255] : [128, 128, 128];
}
