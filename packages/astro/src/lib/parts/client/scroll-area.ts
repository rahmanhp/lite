import { behavior, part, parts } from "@/lib/browser/behavior";

behavior("scroll", (root) => {
  const viewport = part(root, "scroll-viewport");
  if (!viewport) return;
  let hover = false;
  let dragging = false;
  const read = () => {
    for (const bar of parts(root, "scroll-bar")) {
      const vertical = bar.dataset.orientation === "vertical";
      const [seen, all, from] = vertical ? [viewport.clientHeight, viewport.scrollHeight, viewport.scrollTop] : [viewport.clientWidth, viewport.scrollWidth, viewport.scrollLeft];
      const size = all > seen + 1 ? Math.max(18, (seen / all) * seen) / seen : 0;
      bar.hidden = !size || !(hover || dragging);
      const thumb = bar.querySelector<HTMLElement>('[data-liteds-part~="scroll-thumb"]');
      if (!thumb || !size) continue;
      const at = (from / (all - seen)) * (1 / size - 1) * 100;
      thumb.style.setProperty(vertical ? "height" : "width", `${size * 100}%`);
      thumb.style.transform = vertical ? `translateY(${at}%)` : `translateX(${at}%)`;
    }
  };
  const over = (on: boolean) => () => {
    hover = on;
    read();
  };
  root.addEventListener("pointerenter", over(true));
  root.addEventListener("pointerleave", over(false));
  viewport.addEventListener("scroll", read, { passive: true });
  root.addEventListener("pointerdown", (event) => {
    const thumb = (event.target as Element).closest<HTMLElement>('[data-liteds-part~="scroll-thumb"]');
    const bar = thumb?.closest<HTMLElement>('[data-liteds-part~="scroll-bar"]');
    if (!thumb || !bar || !parts(root, "scroll-bar").includes(bar)) return;
    event.preventDefault();
    const vertical = bar.dataset.orientation === "vertical";
    const [track, own] = [bar.getBoundingClientRect(), thumb.getBoundingClientRect()];
    const [start, from] = vertical ? [event.clientY, viewport.scrollTop] : [event.clientX, viewport.scrollLeft];
    const room = vertical ? track.height - own.height : track.width - own.width;
    const scale = (vertical ? viewport.scrollHeight - viewport.clientHeight : viewport.scrollWidth - viewport.clientWidth) / (room || 1);
    dragging = true;
    const move = (now: PointerEvent) => (viewport[vertical ? "scrollTop" : "scrollLeft"] = from + ((vertical ? now.clientY : now.clientX) - start) * scale);
    const stop = () => {
      dragging = false;
      read();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
  });
  const size = new ResizeObserver(read);
  size.observe(viewport);
  if (viewport.firstElementChild) size.observe(viewport.firstElementChild);
  return () => size.disconnect();
});
