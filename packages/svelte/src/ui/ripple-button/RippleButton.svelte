<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { Button } from "../button";
  import type { Ripple, RippleButtonProps } from "./ripple-button";

  /** A button with a wave that spreads from where it is pressed. From the keyboard it starts in the middle. */
  let { ref = $bindable(null), class: className, onclick, children, ...rest }: WithRef<RippleButtonProps, "button"> = $props();

  let ripples = $state.raw<Ripple[]>([]);
  let next = 0;
</script>

<Button
  bind:ref
  data-slot="ripple-button"
  class={cn("relative isolate overflow-hidden", className)}
  onclick={(event) => {
    const box = event.currentTarget.getBoundingClientRect();
    // A press with Enter or Space has no place of its own.
    const keyboard = event.detail === 0;
    const x = keyboard ? box.width / 2 : event.clientX - box.left;
    const y = keyboard ? box.height / 2 : event.clientY - box.top;
    const size = 2 * Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y));
    next += 1;
    ripples = [...ripples, { id: next, x, y, size }];
    onclick?.(event);
  }}
  {...rest as object}
>
  {#each ripples as { id, x, y, size } (id)}
    <span
      aria-hidden="true"
      data-slot="ripple"
      class="pointer-events-none absolute -z-10 animate-ripple rounded-full bg-current"
      style:left={`${x - size / 2}px`}
      style:top={`${y - size / 2}px`}
      style:width={`${size}px`}
      style:height={`${size}px`}
      onanimationend={() => (ripples = ripples.filter((ripple) => ripple.id !== id))}
    ></span>
  {/each}
  {@render children?.()}
</Button>
