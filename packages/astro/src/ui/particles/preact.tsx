/** @jsxImportSource preact */
import { useEffect, useRef } from "preact/compat";
import { cn } from "@/lib/cn";
import type { ComponentProps } from "@/lib/props";
import { useCalm } from "../effect-utils/preact";

export type ParticlesProps = Omit<ComponentProps<"canvas">, "ref" | "children"> & {
  /** How many. Fewer is calmer. */
  quantity?: number;
  /** 1 is a slow drift. */
  speed?: number;
  /** The biggest one, in px. */
  size?: number;
  /** They make way for the mouse. */
  interactive?: boolean;
};
/**
 * Small dots that drift behind something. The color is the text color of the canvas, such as `text-link`. It rests while
 * it is not on the screen, and with reduced motion the dots stand still.
 */
export function Particles({ quantity = 60, speed = 1, size = 3, interactive = true, className, ...props }: ParticlesProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const calm = useCalm();

  useEffect(() => {
    const canvas = ref.current;
    const pen = canvas?.getContext?.("2d");
    if (!canvas || !pen) return;
    let [width, height, frame, tick] = [0, 0, 0, 0];
    let color = "";
    const mouse = { x: -1e4, y: -1e4 };
    // Places are a share of the box, so they survive a new size.
    const dots = Array.from({ length: quantity }, () => {
      const way = Math.random() * Math.PI * 2;
      return { x: Math.random(), y: Math.random(), r: (0.3 + Math.random() * 0.7) * (size / 2), a: 0.25 + Math.random() * 0.6, vx: Math.cos(way) * 0.18, vy: Math.sin(way) * 0.18, dx: 0, dy: 0 };
    });
    const draw = () => {
      // The theme can change at any time.
      if (tick % 30 === 0) color = getComputedStyle(canvas).color;
      tick += 1;
      pen.clearRect(0, 0, width, height);
      pen.fillStyle = color;
      for (const dot of dots) {
        const [x, y] = [dot.x * width + dot.dx, dot.y * height + dot.dy];
        const [mx, my] = [x - mouse.x, y - mouse.y];
        const near = Math.hypot(mx, my);
        const push = near < 90 ? (90 - near) / 90 : 0;
        dot.dx += (push * 48 * (mx / (near || 1)) - dot.dx) * 0.06;
        dot.dy += (push * 48 * (my / (near || 1)) - dot.dy) * 0.06;
        pen.globalAlpha = dot.a;
        pen.beginPath();
        pen.arc(x, y, dot.r, 0, Math.PI * 2);
        pen.fill();
        dot.x = (dot.x + (dot.vx * speed) / (width || 1) + 1) % 1;
        dot.y = (dot.y + (dot.vy * speed) / (height || 1) + 1) % 1;
      }
    };
    const loop = () => {
      draw();
      frame = requestAnimationFrame(loop);
    };
    const resize = () => {
      const density = Math.min(window.devicePixelRatio || 1, 2);
      [width, height] = [canvas.clientWidth, canvas.clientHeight];
      [canvas.width, canvas.height] = [width * density, height * density];
      pen.setTransform(density, 0, 0, density, 0, 0);
      tick = 0;
      draw();
    };
    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    const view = new IntersectionObserver((entries) => {
      cancelAnimationFrame(frame);
      if (!calm && entries[entries.length - 1].isIntersecting) loop();
    });
    view.observe(canvas);
    // Still dots need a new color too when the theme changes.
    const theme = new MutationObserver(resize);
    if (calm) theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    const onMove = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      [mouse.x, mouse.y] = [event.clientX - box.left, event.clientY - box.top];
    };
    if (interactive && !calm) window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      view.disconnect();
      theme.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, [quantity, speed, size, interactive, calm]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      data-slot="particles"
      className={cn("pointer-events-none absolute inset-0 size-full text-link", className)}
      {...props}
    />
  );
}
