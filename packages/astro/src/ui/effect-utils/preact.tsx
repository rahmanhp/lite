/** @jsxImportSource preact */
import { type RefObject, useEffect, useState, useSyncExternalStore } from "preact/compat";
import { isCalm, onCalmChange } from "./effect-utils";

/** The same as a hook, which follows the setting. */
export const useCalm = () => useSyncExternalStore(onCalmChange, isCalm, () => false);
/** Whether an element is on the screen. With `once` it stays true from the first time on. */
export function useInView(ref: RefObject<Element | null>, once = true) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (typeof IntersectionObserver === "undefined") {
      const frame = requestAnimationFrame(() => setSeen(true));
      return () => cancelAnimationFrame(frame);
    }
    const observer = new IntersectionObserver((entries) => {
      const visible = entries[entries.length - 1].isIntersecting;
      setSeen(visible);
      if (visible && once) observer.disconnect();
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, once]);
  return seen;
}
