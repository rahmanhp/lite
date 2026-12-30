"use client";

import createGlobe from "cobe";
import { useEffect, useRef, useState, type ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { tokenColor, useCalm } from "./effect-utils";

export type GlobeMarker = {
  /** Latitude and longitude, such as [-6.2, 106.8] for Jakarta. */
  location: [number, number];
  /** 0.03 is small, 0.1 is large. */
  size?: number;
};
export type GlobeArc = { from: [number, number]; to: [number, number] };

export type GlobeProps = Omit<ComponentProps<"div">, "children" | "ref"> & {
  /** What the globe shows, for screen readers: “Our offices in Jakarta, Berlin and Austin”. */
  "aria-label": string;
  markers?: readonly GlobeMarker[];
  arcs?: readonly GlobeArc[];
  /** Turns by itself. 0 stands still. */
  speed?: number;
  /** The longitude that faces people at first. */
  longitude?: number;
};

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
export function Globe({ markers = NONE, arcs = NONE, speed = 1, longitude = 105, className, ...props }: GlobeProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const turn = useRef({ phi: 0, theta: 0.2, grab: null as { x: number; y: number; phi: number; theta: number } | null });
  const calm = useCalm();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // The side of the earth that looks at people.
    turn.current.phi = Math.PI * 1.5 - (longitude * Math.PI) / 180;
  }, [longitude]);

  useEffect(() => {
    const canvas = ref.current;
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
      phi: turn.current.phi,
      theta: turn.current.theta,
      mapSamples: 16000,
      markers: markers.map(({ location, size = 0.05 }) => ({ location, size })),
      arcs: arcs.map((arc) => ({ ...arc })),
      arcWidth: 0.5,
      arcHeight: 0.3,
      markerElevation: 0.01,
      ...look(),
    });
    let [frame, tick] = [0, 0];
    const loop = () => {
      const now = turn.current;
      if (!calm && !now.grab) now.phi += 0.003 * speed;
      // The theme and the size can change at any time.
      globe.update({ phi: now.phi, theta: now.theta, ...(tick % 30 === 0 && { ...look(), width: side(), height: side() }) });
      if (tick === 8) setReady(true);
      tick += 1;
      frame = requestAnimationFrame(loop);
    };
    const view = new IntersectionObserver((entries) => {
      cancelAnimationFrame(frame);
      if (entries[entries.length - 1].isIntersecting) loop();
    });
    view.observe(canvas);
    return () => {
      cancelAnimationFrame(frame);
      view.disconnect();
      globe.destroy();
    };
  }, [markers, arcs, speed, calm]);

  return (
    <div role="img" data-slot="globe" data-ready={ready || undefined} className={cn("relative aspect-square w-full max-w-120", className)} {...props}>
      {!ready && <span className="absolute inset-[10%] rounded-full border border-line bg-surface" />}
      <canvas
        ref={ref}
        className={cn("absolute inset-0 size-full cursor-grab touch-pan-y opacity-0 transition-opacity select-none duration-(--duration-slowest) active:cursor-grabbing", ready && "opacity-100")}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          turn.current.grab = { x: event.clientX, y: event.clientY, phi: turn.current.phi, theta: turn.current.theta };
        }}
        onPointerMove={(event) => {
          const { grab } = turn.current;
          if (!grab) return;
          const width = event.currentTarget.clientWidth;
          turn.current.phi = grab.phi + ((event.clientX - grab.x) / width) * Math.PI;
          turn.current.theta = Math.max(-0.8, Math.min(0.8, grab.theta + ((event.clientY - grab.y) / width) * 2));
        }}
        onPointerUp={() => (turn.current.grab = null)}
        onPointerCancel={() => (turn.current.grab = null)}
      />
    </div>
  );
}
