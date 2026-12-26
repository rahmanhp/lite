<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { LIGHT, type SpotlightCardProps } from "./spotlight-card";

  /** A card with a soft light under the mouse, on its face and on its border. */
  let {
    ref = $bindable(null),
    size = 360,
    class: className,
    onpointermove,
    children,
    ...rest
  }: WithRef<SpotlightCardProps, "div"> = $props();

  const at = "var(--spot-x, 50%) var(--spot-y, 0%)";
</script>

<div
  bind:this={ref}
  data-slot="spotlight-card"
  onpointermove={(event) => {
    onpointermove?.(event);
    const card = event.currentTarget;
    const box = card.getBoundingClientRect();
    card.style.setProperty("--spot-x", `${event.clientX - box.left}px`);
    card.style.setProperty("--spot-y", `${event.clientY - box.top}px`);
  }}
  class={cn("group/spotlight relative isolate flex flex-col gap-4 rounded-lg border border-line bg-bg p-5 text-fg", className)}
  {...rest}
>
  <span
    aria-hidden="true"
    class={cn(LIGHT, "inset-0 -z-10")}
    style:background-image={`radial-gradient(${size}px circle at ${at}, color-mix(in srgb, var(--color-link) 12%, transparent), transparent 70%)`}
  ></span>
  <span
    aria-hidden="true"
    class={cn(LIGHT, "-inset-px p-px")}
    style:background-image={`radial-gradient(${size * 0.7}px circle at ${at}, var(--color-link), transparent 70%)`}
    style:mask="linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)"
  ></span>
  {@render children?.()}
</div>
