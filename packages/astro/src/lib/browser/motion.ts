/** Small animations of the page itself (Web Animations), with the times of Lite: parts that change place, come and go. */

export const isCalm = () => typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

/** Close to a spring without a bounce. */
export const SETTLE = "cubic-bezier(0.22, 1, 0.36, 1)";

type Box = { x: number; y: number };
export type Flip = {
  /** Reads where the parts are. Call it before they move. */
  read: () => void;
  /** Slides the parts from where they were to where they are now. */
  play: () => void;
};

/**
 * Parts of `root` that slide to a new place instead of jumping there. `key` names a part, so one that is drawn again is
 * the same part; parts that are new fade in with `enter`, and parts that are gone fade out with `exit`.
 */
export function flip(
  root: () => HTMLElement | null,
  selector: string,
  options: { key: (part: HTMLElement) => string; skip?: (part: HTMLElement) => boolean; enter?: Keyframe[]; exit?: Keyframe[]; duration?: number },
): Flip {
  const { key, skip, enter, exit, duration = 260 } = options;
  let old: Map<string, Box & { part: HTMLElement; width: number; height: number }> | null = null;
  const parts = () => [...(root()?.querySelectorAll<HTMLElement>(selector) ?? [])];
  /** Places inside the root, so scrolling the page is no movement. */
  const where = (part: HTMLElement, base: DOMRect) => {
    const box = part.getBoundingClientRect();
    return { x: box.left - base.left, y: box.top - base.top, width: box.width, height: box.height };
  };
  return {
    read() {
      const base = root()?.getBoundingClientRect();
      old = base ? new Map(parts().map((part) => [key(part), { ...where(part, base), part }])) : null;
    },
    play() {
      const before = old;
      const element = root();
      old = null;
      if (!before || !element || isCalm() || !element.animate) return;
      const base = element.getBoundingClientRect();
      const now = new Set<string>();
      for (const part of parts()) {
        const name = key(part);
        now.add(name);
        if (skip?.(part)) continue;
        const was = before.get(name);
        if (!was) {
          if (enter) part.animate(enter, { duration, easing: SETTLE });
          continue;
        }
        const at = where(part, base);
        const [x, y] = [was.x - at.x, was.y - at.y];
        if (Math.abs(x) + Math.abs(y) > 0.5) part.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: "none" }], { duration, easing: SETTLE });
      }
      if (!exit) return;
      for (const [name, was] of before) {
        if (now.has(name)) continue;
        const ghost = was.part.cloneNode(true) as HTMLElement;
        ghost.removeAttribute("id");
        ghost.setAttribute("aria-hidden", "true");
        ghost.inert = true;
        Object.assign(ghost.style, { position: "absolute", left: `${was.x}px`, top: `${was.y}px`, width: `${was.width}px`, height: `${was.height}px`, margin: "0" });
        element.append(ghost);
        const going = ghost.animate(exit, { duration: duration / 2, easing: "ease-out", fill: "forwards" });
        going.finished.catch(() => {}).finally(() => ghost.remove());
      }
    },
  };
}

/** Follows a number like a spring, one step for each frame. `set` gives it a new goal; `stop` ends it. */
export function spring(onValue: (value: number) => void, { stiffness = 260, damping = 22 } = {}) {
  let [value, speed, goal, frame, last] = [0, 0, 0, 0, 0];
  const step = (time: number) => {
    // A tab that was asleep must not make one giant step.
    const passed = Math.min((time - last) / 1000, 1 / 30);
    last = time;
    for (let i = 0; i < 2; i += 1) {
      speed += ((goal - value) * stiffness - speed * damping) * (passed / 2);
      value += speed * (passed / 2);
    }
    const done = Math.abs(goal - value) < 0.001 && Math.abs(speed) < 0.001;
    if (done) [value, speed] = [goal, 0];
    onValue(value);
    frame = done ? 0 : requestAnimationFrame(step);
  };
  return {
    set(next: number) {
      goal = next;
      if (frame || (goal === value && speed === 0)) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    },
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    },
  };
}
