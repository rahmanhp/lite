import { isCalm, SETTLE } from "./motion";

/**
 * Dragging rows and cards to a new place, by mouse, touch or keys. The order belongs to the component: this only says
 * where the held part is now (`onPlace`), and the component draws the list in that order.
 *
 * Lists have `data-drag-list="id"`, the parts in them `data-drag-item="id"`.
 */
export type DragOptions = {
  root: () => HTMLElement | null;
  /** The held part follows the pointer itself, or stays in the list while a copy follows it. */
  copy?: (item: HTMLElement) => HTMLElement;
  onStart?: (id: string) => void;
  /** The held part belongs in this list now, at this place among the other parts. */
  onPlace: (id: string, list: string, index: number) => void;
  onDrop: (id: string) => void;
  onCancel: (id: string) => void;
};

/** Scrolls what the pointer is at the edge of. */
function scrollAt(from: HTMLElement, x: number, y: number) {
  const near = (at: number, start: number, end: number) => (at < start + 40 ? -8 : at > end - 40 ? 8 : 0);
  for (let element: HTMLElement | null = from; element; element = element.parentElement) {
    const page = element === document.documentElement;
    const { overflowX, overflowY } = getComputedStyle(element);
    const box = page ? { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight } : element.getBoundingClientRect();
    const sideways = (page || /auto|scroll/.test(overflowX)) && element.scrollWidth > element.clientWidth ? near(x, box.left, box.right) : 0;
    const upright = (page || /auto|scroll/.test(overflowY)) && element.scrollHeight > element.clientHeight ? near(y, box.top, box.bottom) : 0;
    if (sideways || upright) {
      element.scrollBy(sideways, upright);
      return;
    }
  }
}

export function createDrag(options: DragOptions) {
  let end: ((drop: boolean) => void) | null = null;
  const item = (id: string) => options.root()?.querySelector<HTMLElement>(`[data-drag-item="${CSS.escape(id)}"]`) ?? null;
  const itemsOf = (list: Element) => [...list.querySelectorAll<HTMLElement>("[data-drag-item]")];

  /** Starts once the pointer has moved 5px, or after a short hold on a touch screen (unless `now`). */
  function press(event: PointerEvent, id: string, { now = false } = {}) {
    if (event.button !== 0 || end) return;
    const { pointerId, pointerType, clientX, clientY } = event;
    const touch = pointerType === "touch" && !now;
    let [x, y] = [clientX, clientY];
    let held = false;
    let frame = 0;
    let ghost: HTMLElement | null = null;
    let box = { left: 0, top: 0, width: 0, height: 0 };
    let shift = { x: 0, y: 0 };

    const follow = () => {
      const element = item(id);
      if (!held || !element) return;
      if (ghost) ghost.style.translate = `${x - clientX}px ${y - clientY}px`;
      else {
        // The list may have been drawn in a new order: count from where the row is without the shift.
        const at = element.getBoundingClientRect();
        shift = { x: 0, y: box.top + (y - clientY) - (at.top - shift.y) };
        element.style.translate = `0 ${shift.y}px`;
      }
    };
    const place = () => {
      const root = options.root();
      if (!root) return;
      const lists = [...root.querySelectorAll<HTMLElement>("[data-drag-list]")];
      const middle = { x: box.left + box.width / 2 + (ghost ? x - clientX : 0), y: box.top + box.height / 2 + (y - clientY) };
      const far = (list: Element) => {
        const at = list.getBoundingClientRect();
        return Math.max(at.left - middle.x, 0, middle.x - at.right) + Math.max(at.top - middle.y, 0, middle.y - at.bottom) / 4;
      };
      const list = lists.sort((a, b) => far(a) - far(b))[0];
      if (!list) return;
      const others = itemsOf(list).filter((other) => other.dataset.dragItem !== id);
      const index = others.filter((other) => {
        // Without the slide that may still run on it.
        const top = other.getBoundingClientRect().top;
        return top + other.offsetHeight / 2 < middle.y;
      }).length;
      options.onPlace(id, list.dataset.dragList ?? "", index);
    };
    const tick = () => {
      const root = options.root();
      if (root) scrollAt(root, x, y);
      place();
      follow();
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      const element = item(id);
      if (held || !element) return;
      held = true;
      const at = element.getBoundingClientRect();
      box = { left: at.left, top: at.top, width: at.width, height: at.height };
      if (options.copy) {
        ghost = options.copy(element);
        ghost.setAttribute("aria-hidden", "true");
        ghost.setAttribute("popover", "manual");
        Object.assign(ghost.style, { position: "fixed", inset: "auto", left: `${at.left}px`, top: `${at.top}px`, width: `${at.width}px`, margin: "0", pointerEvents: "none" });
        element.append(ghost);
        ghost.showPopover?.();
      }
      document.documentElement.style.cursor = "grabbing";
      options.onStart?.(id);
      frame = requestAnimationFrame(tick);
    };
    const hold = touch ? setTimeout(start, 200) : undefined;
    if (now) start();

    const onMove = (move: PointerEvent) => {
      if (move.pointerId !== pointerId) return;
      [x, y] = [move.clientX, move.clientY];
      const far = Math.hypot(x - clientX, y - clientY);
      if (!held && touch && far > 6) return stop(false);
      if (!held && !touch && far > 4) start();
      if (held) move.preventDefault();
    };
    const onUp = (up: PointerEvent) => up.pointerId === pointerId && stop(up.type === "pointerup");
    const onKey = (key: KeyboardEvent) => {
      if (key.key !== "Escape" || !held) return;
      key.preventDefault();
      key.stopPropagation();
      stop(false);
    };
    // A held card must not scroll the page under a finger, and the click after a drag is no click.
    const onTouch = (move: TouchEvent) => held && move.preventDefault();
    const onClick = (click: MouseEvent) => {
      click.preventDefault();
      click.stopPropagation();
    };
    const stop = (drop: boolean) => {
      end = null;
      clearTimeout(hold);
      cancelAnimationFrame(frame);
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointercancel", onUp);
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("touchmove", onTouch);
      if (!held) return;
      document.documentElement.style.cursor = "";
      document.addEventListener("click", onClick, { capture: true, once: true });
      setTimeout(() => document.removeEventListener("click", onClick, true));
      const element = item(id);
      const from = (ghost ?? element)?.getBoundingClientRect();
      ghost?.remove();
      if (element) element.style.translate = "";
      if (drop) options.onDrop(id);
      else options.onCancel(id);
      // Glides from the pointer to its new place.
      requestAnimationFrame(() => {
        const landed = item(id);
        if (!landed || !from || isCalm()) return;
        const at = landed.getBoundingClientRect();
        landed.animate?.([{ translate: `${from.left - at.left}px ${from.top - at.top}px`, zIndex: 10 }, { translate: "none", zIndex: 10 }], { duration: 200, easing: SETTLE });
      });
    };
    end = stop;
    document.addEventListener("pointermove", onMove, { passive: false });
    document.addEventListener("pointerup", onUp);
    document.addEventListener("pointercancel", onUp);
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("touchmove", onTouch, { passive: false });
  }

  /** The place an arrow key moves a held part to: the next place in its list, or the same height in the next list. */
  function step(key: string, id: string) {
    const element = item(id);
    const list = element?.closest<HTMLElement>("[data-drag-list]");
    if (!element || !list) return false;
    const index = itemsOf(list).indexOf(element);
    if (key === "ArrowUp" || key === "ArrowDown") {
      const to = index + (key === "ArrowUp" ? -1 : 1);
      if (to >= 0 && to < itemsOf(list).length) options.onPlace(id, list.dataset.dragList ?? "", to);
      return true;
    }
    if (key !== "ArrowLeft" && key !== "ArrowRight") return false;
    const lists = [...(options.root()?.querySelectorAll<HTMLElement>("[data-drag-list]") ?? [])];
    const back = (key === "ArrowLeft") !== (getComputedStyle(list).direction === "rtl");
    const next = lists[lists.indexOf(list) + (back ? -1 : 1)];
    if (next) options.onPlace(id, next.dataset.dragList ?? "", Math.min(index, itemsOf(next).length));
    return true;
  }
  return { press, step, cancel: () => end?.(false) };
}
