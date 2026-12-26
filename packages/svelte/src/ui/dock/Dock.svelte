<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { type DockProps, REACH } from "./dock";

  /**
   * A row of big icons at the bottom of an app. The icon under the mouse grows, and its neighbors a little less. It stays
   * still on touch screens and with reduced motion.
   */
  let {
    ref = $bindable(null),
    magnify = 1.4,
    class: className,
    onpointerenter,
    onpointermove,
    onpointerleave,
    children,
    ...others
  }: WithRef<DockProps, "nav"> = $props();

  // The centers of the items at rest: measured once, because the items move while they grow.
  let centers: { item: HTMLElement; x: number; width: number }[] = [];
  const rest = () => {
    centers.forEach(({ item }) => item.style.removeProperty("--dock-scale"));
    centers = [];
  };
</script>

<nav
  bind:this={ref}
  data-slot="dock"
  class={cn("w-fit max-w-full rounded-xl border border-line bg-bg p-2 shadow-md", className)}
  onpointerenter={(event) => {
    onpointerenter?.(event);
    if (magnify <= 1 || event.pointerType !== "mouse" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    centers = [...event.currentTarget.querySelectorAll<HTMLElement>("[data-slot=dock-item]")].map((item) => {
      const box = item.getBoundingClientRect();
      return { item, x: box.left + box.width / 2, width: box.width };
    });
  }}
  onpointermove={(event) => {
    onpointermove?.(event);
    for (const { item, x, width } of centers) {
      const far = Math.min(1, Math.abs(event.clientX - x) / (width * REACH));
      item.style.setProperty("--dock-scale", String(1 + (magnify - 1) * Math.cos((far * Math.PI) / 2) ** 2));
    }
  }}
  onpointerleave={(event) => {
    onpointerleave?.(event);
    rest();
  }}
  {...others}
>
  <ul class="flex h-11 items-end gap-1">
    {@render children?.()}
  </ul>
</nav>
