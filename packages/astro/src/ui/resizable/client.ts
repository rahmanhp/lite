import { behavior, control, emit, parts } from "@/lib/browser/behavior";

/** Room around the thin line that also takes the pointer, in pixels. */
const REACH = 8;

behavior("resizable", (root) => {
  const vertical = root.dataset.orientation === "vertical";
  const panels = () => parts(root, "resizable-panel");
  const handles = () => parts(root, "resizable-handle");
  const sizes = () => {
    const raw = panels().map((panel) => parseFloat(panel.style.flexGrow));
    const sum = raw.reduce((total, size) => total + size, 0) || 1;
    return raw.map((size) => (size / sum) * 100);
  };
  const limit = (index: number) => {
    const { min, max } = panels()[index].dataset;
    return { min: Number(min ?? 0), max: Number(max ?? 100) };
  };
  const show = (next: number[]) => {
    panels().forEach((panel, i) => (panel.style.flexGrow = String(next[i])));
    handles().forEach((handle, i) => {
      handle.setAttribute("aria-valuenow", String(Math.round(next[i])));
      handle.setAttribute("aria-valuemin", String(limit(i).min));
      handle.setAttribute("aria-valuemax", String(limit(i).max));
    });
  };
  /** Moves a handle by `by` percent. A panel that is at its smallest passes the push on to the next one. */
  const move = (start: number[], handle: number, by: number) => {
    const next = [...start];
    const before = next.map((_, i) => i).filter((i) => i <= handle).reverse();
    const after = next.map((_, i) => i).filter((i) => i > handle);
    const [growing, shrinking] = by > 0 ? [before, after] : [after, before];
    const room = (list: number[], of: (i: number) => number) => list.reduce((sum, i) => sum + Math.max(0, of(i)), 0);
    let left = Math.min(Math.abs(by), room(shrinking, (i) => next[i] - limit(i).min), room(growing, (i) => limit(i).max - next[i]));
    let give = left;
    for (const i of shrinking) {
      const part = Math.min(give, Math.max(0, next[i] - limit(i).min));
      next[i] -= part;
      give -= part;
    }
    for (const i of growing) {
      const part = Math.min(left, Math.max(0, limit(i).max - next[i]));
      next[i] += part;
      left -= part;
    }
    show(next);
  };
  const point = (event: PointerEvent) => (vertical ? event.clientY : event.clientX);
  const isRtl = !vertical && getComputedStyle(root).direction === "rtl";
  const usable = (handle: HTMLElement) => handle.getAttribute("aria-disabled") !== "true";
  const under = (event: PointerEvent) =>
    handles().findIndex((handle) => {
      const box = handle.getBoundingClientRect();
      const at = vertical ? box.top + box.height / 2 : box.left + box.width / 2;
      return usable(handle) && Math.abs(point(event) - at) <= REACH;
    });
  let drag: { handle: number; from: number; sizes: number[] } | undefined;
  root.addEventListener("pointerdown", (event) => {
    const target = event.target as Element;
    if (event.button !== 0 || event.defaultPrevented || target.closest('[data-liteds~="resizable"]') !== root) return;
    // A control right next to the line keeps its own press.
    if (!target.closest('[data-liteds-part="resizable-handle"]') && target.closest("a, button, input, select, textarea")) return;
    const handle = under(event);
    if (handle < 0) return;
    event.preventDefault();
    root.setPointerCapture(event.pointerId);
    drag = { handle, from: point(event), sizes: sizes() };
    handles()[handle].focus({ preventScroll: true });
  });
  root.addEventListener("pointermove", (event) => {
    if (!drag) {
      root.style.cursor = under(event) < 0 ? "" : vertical ? "row-resize" : "col-resize";
      return;
    }
    const by = ((point(event) - drag.from) / (vertical ? root.offsetHeight : root.offsetWidth)) * 100;
    move(drag.sizes, drag.handle, isRtl ? -by : by);
  });
  const end = () => {
    if (drag) emit(root, "value-change", sizes());
    drag = undefined;
  };
  root.addEventListener("pointerup", end);
  root.addEventListener("pointercancel", end);
  root.addEventListener("keydown", (event) => {
    const handle = handles().indexOf(event.target as HTMLElement);
    if (handle < 0 || !usable(handles()[handle])) return;
    const step = { [vertical ? "ArrowDown" : isRtl ? "ArrowLeft" : "ArrowRight"]: 5, [vertical ? "ArrowUp" : isRtl ? "ArrowRight" : "ArrowLeft"]: -5, End: 100, Home: -100 }[event.key];
    if (!step) return;
    event.preventDefault();
    move(sizes(), handle, step);
    emit(root, "value-change", sizes());
  });
  show(sizes());
  control(root, { value: { get: sizes, set: show } });
});
