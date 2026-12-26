<script lang="ts">
  import { cn } from "@/lib/cn";
  import { css } from "@/lib/css";
  import type { WithRef } from "@/lib/node";
  import type { AnimatedBeamProps } from "./animated-beam";

  /** A line between two things on the page, with light that runs along it. It follows them when the page changes size. */
  let {
    ref = $bindable(null),
    container,
    from,
    to,
    curve = 0,
    duration = 3,
    delay = 0,
    reverse = false,
    class: className,
    style,
    ...rest
  }: WithRef<AnimatedBeamProps, "svg"> = $props();

  let line = $state("");
  $effect(() => {
    const box = container;
    const [a, b] = [from, to];
    if (!box || !a || !b) return;
    const measure = () => {
      const base = box.getBoundingClientRect();
      const center = (element: HTMLElement) => {
        const r = element.getBoundingClientRect();
        return [r.left - base.left - box.clientLeft + r.width / 2, r.top - base.top - box.clientTop + r.height / 2].map(
          (n) => Math.round(n * 10) / 10,
        );
      };
      const [[x1, y1], [x2, y2]] = [center(a), center(b)];
      line = `M ${x1},${y1} Q ${(x1 + x2) / 2},${(y1 + y2) / 2 - curve} ${x2},${y2}`;
    };
    const frame = requestAnimationFrame(measure);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    for (const element of [box, a, b]) observer?.observe(element);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  });
  const light = "animate-beam fill-none [animation-fill-mode:backwards]";
  const move: string = $derived(css({ animationDelay: `${delay}s`, animationDirection: reverse ? "reverse" : undefined }));
</script>

<svg
  bind:this={ref}
  aria-hidden="true"
  data-slot="animated-beam"
  class={cn("pointer-events-none absolute inset-0 size-full overflow-visible text-link", className)}
  style:--effect-duration={`${duration}s`}
  {style}
  {...rest}
>
  {#if line}
    <path d={line} stroke-width={1.5} class="fill-none stroke-line"></path>
    <!-- A long soft tail and a short bright head. Outside its trip the light stands before the start of the line. -->
    <path
      d={line}
      pathLength={1}
      stroke-width={2}
      stroke-dasharray="0.3 2"
      stroke-dashoffset={0.3}
      stroke="currentColor"
      opacity={0.35}
      class={light}
      style={move}
    ></path>
    <path
      d={line}
      pathLength={1}
      stroke-width={2}
      stroke-dasharray="0 0.1 0.12 2"
      stroke-dashoffset={0.3}
      stroke="currentColor"
      class={light}
      style={move}
    ></path>
  {/if}
</svg>
