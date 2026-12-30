<script lang="ts">
  import createGlobe from "cobe";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { tokenColor, useCalm } from "../effect-utils";
  import { type GlobeProps, hasWebGL, NONE, share } from "./globe";

  /**
   * The earth in small dots, with places and lines between them. It turns slowly and people can drag it. With reduced
   * motion it only moves when they drag it. Without WebGL a plain round shape is left.
   */
  let {
    ref = $bindable(null),
    markers = NONE,
    arcs = NONE,
    speed = 1,
    longitude = 105,
    class: className,
    ...rest
  }: WithRef<GlobeProps, "div"> = $props();

  let screen = $state<HTMLCanvasElement | null>(null);
  const turn = { phi: 0, theta: 0.2, grab: null as { x: number; y: number; phi: number; theta: number } | null };
  const calm = useCalm();
  let ready = $state(false);
  $effect(() => {
    // The side of the earth that looks at people.
    turn.phi = Math.PI * 1.5 - (longitude * Math.PI) / 180;
  });
  $effect(() => {
    const canvas = screen;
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
      phi: turn.phi,
      theta: turn.theta,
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
      const now = turn;
      if (!calm.current && !now.grab) now.phi += 0.003 * speed;
      // The theme and the size can change at any time.
      globe.update({ phi: now.phi, theta: now.theta, ...(tick % 30 === 0 && { ...look(), width: side(), height: side() }) });
      if (tick === 8) ready = true;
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
  });
</script>

<div
  bind:this={ref}
  role="img"
  data-slot="globe"
  data-ready={ready || undefined}
  class={cn("relative aspect-square w-full max-w-120", className)}
  {...rest}
>
  {#if !ready}
    <span class="absolute inset-[10%] rounded-full border border-line bg-surface"></span>
  {/if}<canvas
    bind:this={screen}
    class={cn(
      "absolute inset-0 size-full cursor-grab touch-pan-y opacity-0 transition-opacity select-none duration-(--duration-slowest) active:cursor-grabbing",
      ready && "opacity-100",
    )}
    onpointerdown={(event) => {
      event.currentTarget.setPointerCapture(event.pointerId);
      turn.grab = { x: event.clientX, y: event.clientY, phi: turn.phi, theta: turn.theta };
    }}
    onpointermove={(event) => {
      const { grab } = turn;
      if (!grab) return;
      const width = event.currentTarget.clientWidth;
      turn.phi = grab.phi + ((event.clientX - grab.x) / width) * Math.PI;
      turn.theta = Math.max(-0.8, Math.min(0.8, grab.theta + ((event.clientY - grab.y) / width) * 2));
    }}
    onpointerup={() => (turn.grab = null)}
    onpointercancel={() => (turn.grab = null)}
  ></canvas>
</div>
