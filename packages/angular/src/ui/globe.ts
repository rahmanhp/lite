import { afterRenderEffect, Component, computed, ElementRef, input, numberAttribute, signal, viewChild } from "@angular/core";
import createGlobe from "cobe";
import { cn } from "@/lib/cn";
import { elementOf, watch } from "@/lib/reactive";
import { tokenColor, useCalm } from "./effect-utils";

export type GlobeMarker = {
  /** Latitude and longitude, such as [-6.2, 106.8] for Jakarta. */
  location: [number, number];
  /** 0.03 is small, 0.1 is large. */
  size?: number;
};

export type GlobeArc = { from: [number, number]; to: [number, number] };

const share = (color: [number, number, number]) => color.map((n) => n / 255) as [number, number, number];

const NONE: never[] = [];

function hasWebGL() {
  const probe = document.createElement("canvas");
  return Boolean(probe.getContext?.("webgl2") ?? probe.getContext?.("webgl"));
}

/**
 * The earth in small dots, with places and lines between them. It turns slowly and people can drag it. With reduced
 * motion it only moves when they drag it. Without WebGL a plain round shape is left.
 */
@Component({
  selector: "[liteGlobe]",
  host: { role: "img", "data-slot": "globe", "[attr.data-ready]": "ready() || undefined", "[class]": "classes()" },
  template: `
    @if (!ready()) {
      <span class="absolute inset-[10%] rounded-full border border-line bg-surface"></span>
    }
    <canvas
      #rootRef
      [class]="
        cn(
          'absolute inset-0 size-full cursor-grab touch-pan-y opacity-0 transition-opacity select-none duration-(--duration-slowest) active:cursor-grabbing',
          ready() && 'opacity-100'
        )
      "
      (pointerdown)="onCanvasPointerdown($event)"
      (pointermove)="onCanvasPointermove($event)"
      (pointerup)="turn.grab = null"
      (pointercancel)="turn.grab = null"
    ></canvas>
  `,
})
export class Globe {
  readonly markers = input<readonly GlobeMarker[]>(NONE);
  readonly arcs = input<readonly GlobeArc[]>(NONE);
  /** Turns by itself. 0 stands still. */
  readonly speed = input(1, { transform: numberAttribute });
  /** The longitude that faces people at first. */
  readonly longitude = input(105, { transform: numberAttribute });
  private readonly rootRef = viewChild<unknown, ElementRef<HTMLCanvasElement>>("rootRef", { read: ElementRef });
  protected readonly root = elementOf(this.rootRef);
  protected readonly calm = useCalm();
  protected readonly ready = signal(false);
  readonly userClass = input("", { alias: "class" });
  protected readonly classes = computed(() => cn("relative aspect-square w-full max-w-120", this.userClass()));
  protected readonly cn = cn;
  protected readonly turn = { phi: 0, theta: 0.2, grab: null as { x: number; y: number; phi: number; theta: number } | null };
  protected onCanvasPointerdown(event: PointerEvent) {
    (event.currentTarget as HTMLCanvasElement).setPointerCapture(event.pointerId);
    this.turn.grab = { x: event.clientX, y: event.clientY, phi: this.turn.phi, theta: this.turn.theta };
  }
  protected onCanvasPointermove(event: PointerEvent) {
    const { grab } = this.turn;
    if (!grab) return;
    const width = (event.currentTarget as HTMLCanvasElement).clientWidth;
    this.turn.phi = grab.phi + ((event.clientX - grab.x) / width) * Math.PI;
    this.turn.theta = Math.max(-0.8, Math.min(0.8, grab.theta + ((event.clientY - grab.y) / width) * 2));
  }
  constructor() {
    watch(
      () => this.longitude(),
      (next) => (this.turn.phi = Math.PI * 1.5 - (next * Math.PI) / 180),
      true,
    );
    afterRenderEffect((onCleanup) => {
      const canvas = this.root();
      if (!canvas || !hasWebGL()) return;
      const look = () => {
        const bg = tokenColor(canvas, "--color-bg");
        const dark = bg[0] < 128;
        return {
          dark: dark ? 1 : 0,
          baseColor: (dark ? [0.42, 0.46, 0.55] : [1, 1, 1]) as [number, number, number],
          glowColor: (dark ? [0.1, 0.13, 0.22] : [0.95, 0.96, 1]) as [number, number, number],
          markerColor: share(tokenColor(canvas, "--color-link")),
          arcColor: share(tokenColor(canvas, "--color-link")),
          mapBrightness: dark ? 5 : 6,
          diffuse: dark ? 1.4 : 1.2,
        };
      };
      const density = Math.min(window.devicePixelRatio || 1, 2);
      const side = () => (canvas.clientWidth || 300) * density;
      const globe = createGlobe(canvas, {
        // cobe multiplies the size itself.
        devicePixelRatio: 1,
        width: side(),
        height: side(),
        phi: this.turn.phi,
        theta: this.turn.theta,
        mapSamples: 16000,
        markers: this.markers().map(({ location, size = 0.05 }) => ({ location, size })),
        arcs: this.arcs().map((arc) => ({ ...arc })),
        arcWidth: 0.5,
        arcHeight: 0.3,
        markerElevation: 0.01,
        ...look(),
      });
      let [frame, tick] = [0, 0];
      const loop = () => {
        const now = this.turn;
        if (!this.calm() && !now.grab) now.phi += 0.003 * this.speed();
        // The theme and the size can change at any time.
        globe.update({ phi: now.phi, theta: now.theta, ...(tick % 30 === 0 && { ...look(), width: side(), height: side() }) });
        if (tick === 8) this.ready.set(true);
        tick += 1;
        frame = requestAnimationFrame(loop);
      };
      const view = new IntersectionObserver((entries) => {
        cancelAnimationFrame(frame);
        if (entries[entries.length - 1].isIntersecting) loop();
      });
      view.observe(canvas);
      onCleanup(() => {
        cancelAnimationFrame(frame);
        view.disconnect();
        globe.destroy();
      });
    });
  }
}
