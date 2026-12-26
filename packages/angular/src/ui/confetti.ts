import { Component, input } from "@angular/core";
import { Button } from "./button";
import { isCalm } from "./effect-utils";

const COLORS = ["--liteds-blue-500", "--liteds-cyan-400", "--liteds-green-500", "--liteds-amber-400", "--liteds-red-500"];

export type ConfettiOptions = {
  /** Where it starts, in px in the window. The default is the middle, a little above the bottom. */
  x?: number;
  y?: number;
  count?: number;
  /** How wide it opens, in degrees. */
  spread?: number;
  /** CSS colors. The default is five Lite colors. */
  colors?: string[];
};

/**
 * Throws confetti over the whole window, once. It draws on a layer of its own that nobody can click or hear, and takes
 * it away again. With reduced motion nothing happens, so always say what went well in words too.
 */
export function fireConfetti({ x, y, count = 90, spread = 70, colors }: ConfettiOptions = {}) {
  if (typeof window === "undefined" || isCalm()) return;
  const canvas = document.createElement("canvas");
  const pen = canvas.getContext?.("2d");
  if (!pen) return;
  const [width, height] = [window.innerWidth, window.innerHeight];
  const density = Math.min(window.devicePixelRatio || 1, 2);
  [canvas.width, canvas.height] = [width * density, height * density];
  canvas.setAttribute("aria-hidden", "true");
  canvas.dataset["slot"] = "confetti";
  canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:60";
  document.body.append(canvas);
  pen.scale(density, density);

  const root = getComputedStyle(document.documentElement);
  const paint = colors ?? COLORS.map((name) => root.getPropertyValue(name).trim() || "#1955ff");
  const bits = Array.from({ length: count }, (_, i) => {
    const way = ((-90 + (Math.random() - 0.5) * spread) * Math.PI) / 180;
    const force = 480 + Math.random() * 620;
    return {
      x: x ?? width / 2,
      y: y ?? height * 0.8,
      vx: Math.cos(way) * force,
      vy: Math.sin(way) * force,
      turn: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 14,
      flip: Math.random() * Math.PI * 2,
      w: 6 + Math.random() * 5,
      h: 8 + Math.random() * 6,
      round: i % 4 === 0,
      color: paint[i % paint.length],
    };
  });
  const LIFE = 2.6;
  const start = performance.now();
  let last = start;
  const step = (now: number) => {
    const age = (now - start) / 1000;
    const dt = Math.max(0, Math.min(0.04, (now - last) / 1000));
    last = now;
    pen.clearRect(0, 0, width, height);
    if (age > LIFE) return canvas.remove();
    for (const bit of bits) {
      // The air slows them down, and they swing on the way down.
      const drag = Math.exp(-2.2 * dt);
      bit.vx *= drag;
      bit.vy = bit.vy * drag + 900 * dt;
      bit.x += (bit.vx + Math.sin(age * 5 + bit.flip) * 24) * dt;
      bit.y += bit.vy * dt;
      bit.turn += bit.spin * dt;
      pen.save();
      pen.globalAlpha = Math.min(1, (LIFE - age) * 2);
      pen.translate(bit.x, bit.y);
      pen.rotate(bit.turn);
      pen.scale(Math.cos(age * 8 + bit.flip), 1);
      pen.fillStyle = bit.color;
      if (bit.round) {
        pen.beginPath();
        pen.arc(0, 0, bit.w / 2, 0, Math.PI * 2);
        pen.fill();
      } else pen.fillRect(-bit.w / 2, -bit.h / 2, bit.w, bit.h);
      pen.restore();
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/** A button that throws confetti from itself. */
@Component({
  selector: "[liteConfettiButton]",
  host: { "data-slot": "confetti-button", "(click)": "onClick($event)" },
  template: `<ng-content />`,
})
export class ConfettiButton extends Button {
  readonly options = input<ConfettiOptions>();
  protected onClick(event: MouseEvent) {
    if (event.defaultPrevented) return;
    const box = (event.currentTarget as HTMLButtonElement).getBoundingClientRect();
    fireConfetti({ x: box.left + box.width / 2, y: box.top, ...this.options() });
  }
}
