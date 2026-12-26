<script lang="ts">
  import type { WithRef } from "@/lib/node";
  import { Button } from "../button";
  import { type ConfettiButtonProps, fireConfetti } from "./confetti";

  /** A button that throws confetti from itself. */
  let { ref = $bindable(null), options, onclick, ...rest }: WithRef<ConfettiButtonProps, "button"> = $props();
</script>

<Button
  bind:ref
  data-slot="confetti-button"
  onclick={(event) => {
    onclick?.(event);
    if (event.defaultPrevented) return;
    const box = event.currentTarget.getBoundingClientRect();
    fireConfetti({ x: box.left + box.width / 2, y: box.top, ...options });
  }}
  {...rest as object}
/>
