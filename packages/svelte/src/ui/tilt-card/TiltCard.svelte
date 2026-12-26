<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { isCalm } from "../effect-utils";
  import type { TiltCardProps } from "./tilt-card";

  /** A card that leans towards the mouse, as if it had a depth. On touch screens and with reduced motion it lies flat. */
  let {
    ref = $bindable(null),
    max = 8,
    glare = true,
    class: className,
    onpointermove,
    onpointerleave,
    children,
    ...rest
  }: WithRef<TiltCardProps, "div"> = $props();
</script>

<div
  bind:this={ref}
  data-slot="tilt-card"
  class="group/tilt flex perspective-distant"
  onpointermove={(event) => {
    onpointermove?.(event);
    if (event.pointerType !== "mouse" || isCalm()) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    const { style } = event.currentTarget;
    style.setProperty("--tilt-x", `${(-y * 2 * max).toFixed(2)}deg`);
    style.setProperty("--tilt-y", `${(x * 2 * max).toFixed(2)}deg`);
    style.setProperty("--glare-x", `${Math.round((x + 0.5) * 100)}%`);
    style.setProperty("--glare-y", `${Math.round((y + 0.5) * 100)}%`);
  }}
  onpointerleave={(event) => {
    onpointerleave?.(event);
    for (const name of ["--tilt-x", "--tilt-y"]) event.currentTarget.style.removeProperty(name);
  }}
  {...rest}
>
  <div
    class={cn(
      "relative w-full overflow-hidden rounded-lg border border-line bg-bg text-fg shadow-sm transition-[transform,box-shadow] duration-(--duration-slow) ease-out transform-3d group-hover/tilt:shadow-lg",
      className,
    )}
    style:transform="rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg))"
  >
    {@render children?.()}{#if glare}
      <span
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-(--duration-slower) group-hover/tilt:opacity-100 motion-reduce:hidden pointer-coarse:hidden"
        style:background-image="radial-gradient(circle at var(--glare-x, 50%) var(--glare-y, 0%), rgb(255 255 255 / 0.22), transparent 55%)"
      ></span>
    {/if}
  </div>
</div>
