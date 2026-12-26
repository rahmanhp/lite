<script lang="ts">
  import { cn } from "@/lib/cn";
  import { Button } from "../button";
  import { isCalm } from "../effect-utils";
  import type { MagneticButtonProps } from "./magnetic-button";

  /** A button that leans towards the mouse when it comes near, and springs back. It stays put for touch and keyboard. */
  let { reach = 48, strength = 0.3, class: className, ...rest }: MagneticButtonProps = $props();

  let ref = $state<HTMLButtonElement | null>(null);
  $effect(() => {
    const onMove = (event: PointerEvent) => {
      const button = ref;
      if (!button || event.pointerType !== "mouse") return;
      // Its own place on the page, without the step it already took.
      const [dx, dy] = (button.style.translate || "0px 0px").split(" ").map(parseFloat);
      const box = button.getBoundingClientRect();
      const x = event.clientX - (box.left - (dx || 0) + box.width / 2);
      const y = event.clientY - (box.top - (dy || 0) + box.height / 2);
      const near = Math.abs(x) < box.width / 2 + reach && Math.abs(y) < box.height / 2 + reach && !button.disabled && !isCalm();
      const next = near ? `${(x * strength).toFixed(1)}px ${(y * strength).toFixed(1)}px` : "";
      if (button.style.translate !== next) button.style.translate = next;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  });
</script>

<Button
  bind:ref
  data-slot="magnetic-button"
  class={cn("transition-[translate,background-color] duration-(--duration-spring-snappy) ease-spring-snappy", className)}
  {...rest}
/>
