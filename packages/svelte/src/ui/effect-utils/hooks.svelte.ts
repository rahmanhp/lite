import { MediaQuery } from "svelte/reactivity";

/** Whether people asked their device for less motion (`.current`), which follows the setting. */
export const useCalm = (): { readonly current: boolean } => new MediaQuery("(prefers-reduced-motion: reduce)", false);

/** Whether an element is on the screen (`.current`). With `once` it stays true from the first time on. */
export function useInView(target: () => Element | null, once: () => boolean = () => true) {
  let seen = $state(false);
  $effect(() => {
    const element = target();
    const stop = once();
    if (!element) return;
    if (typeof IntersectionObserver === "undefined") {
      const frame = requestAnimationFrame(() => {
        seen = true;
      });
      return () => cancelAnimationFrame(frame);
    }
    const observer = new IntersectionObserver((entries) => {
      const visible = entries[entries.length - 1].isIntersecting;
      seen = visible;
      if (visible && stop) observer.disconnect();
    });
    observer.observe(element);
    return () => observer.disconnect();
  });
  return {
    get current() {
      return seen;
    },
  };
}
