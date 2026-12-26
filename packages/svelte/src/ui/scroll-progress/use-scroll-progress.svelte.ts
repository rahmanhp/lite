/** How far the page, or the scroll area in `target`, is scrolled: from 0 to 1, in `.current`. */
export function useScrollProgress(target: () => HTMLElement | null | undefined) {
  let progress = $state(0);
  $effect(() => {
    const given = target();
    const area = given === undefined ? document.documentElement : given;
    if (!area) return;
    const from: HTMLElement | Window = given ?? window;
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const room = area.scrollHeight - area.clientHeight;
        progress = room > 0 ? Math.max(0, Math.min(1, area.scrollTop / room)) : 0;
      });
    };
    measure();
    from.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      from.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  });
  return {
    get current() {
      return progress;
    },
  };
}
