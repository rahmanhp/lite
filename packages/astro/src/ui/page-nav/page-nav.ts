export type PageNavItem = { id: string; label: string };
/** A section counts as current once its top passes this line (sticky header plus a little room). */
export const ACTIVE_LINE = 120;
/** How far the page must scroll (px) before an open floating list closes. */
export const SCROLL_SLOP = 16;
export function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  window.addEventListener("resize", onChange);
  window.addEventListener("hashchange", onChange);
  return () => {
    window.removeEventListener("scroll", onChange);
    window.removeEventListener("resize", onChange);
    window.removeEventListener("hashchange", onChange);
  };
}
export function currentId(ids: readonly string[]) {
  const root = document.documentElement;
  // At the very bottom the last sections may never reach the line, so the last one is current.
  if (window.scrollY > 0 && window.scrollY + window.innerHeight >= root.scrollHeight - 2) return ids[ids.length - 1];
  let id = ids[0];
  for (const each of ids) {
    const el = document.getElementById(each);
    if (el && el.getBoundingClientRect().top <= ACTIVE_LINE) id = each;
  }
  return id;
}
export type PageNavProps = {
  items: PageNavItem[];
  /** Visible title and accessible name, e.g. "On this page". */
  label: string;
  /** Classes for the inline list (wide screens). */
  className?: string;
  /** Classes for the floating card (up to 1024px), e.g. to place it somewhere other than the bottom of the viewport. */
  barClassName?: string;
};
// The list grows upward out of the bar (height only) and shrinks back into it. Visibility flips at the end of the
// close, so the closed list is never focusable or read out.
export const OPEN = "height var(--duration-slow) var(--ease-in-out), visibility 0s";
export const CLOSE = "height var(--duration-slow) var(--ease-in-out), visibility 0s linear var(--duration-slow)";
