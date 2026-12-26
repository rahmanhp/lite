<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { Button } from "../button";
  import type { ShimmerButtonProps } from "./shimmer-button";

  /** A button with a light that passes over it now and then, for the one main action of a landing page. */
  let { ref = $bindable(null), duration = 4, class: className, style, children, ...rest }: WithRef<ShimmerButtonProps, "button"> = $props();
</script>

<Button
  bind:ref
  data-slot="shimmer-button"
  class={cn("relative isolate overflow-hidden", className)}
  style={`--effect-duration: ${duration}s; ${style ?? ""}`}
  {...rest as object}
>
  <!-- Under the words, so they stay easy to read. -->
  <span
    aria-hidden="true"
    class="pointer-events-none absolute inset-y-0 left-0 -z-10 w-1/2 animate-sweep bg-linear-100 from-transparent via-current/20 to-transparent motion-reduce:hidden"
  ></span>
  {@render children?.()}
</Button>
