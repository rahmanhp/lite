<script lang="ts">
  import { SparkleStrokeIcon } from "@liteds/icons-svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  /** Figma `Assistant mark`: a round `primary-subtle` tile with a sparkle. 28px next to a message, 44px in a welcome. */
  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLAttributes<HTMLSpanElement>, "span"> = $props();
</script>

<span
  bind:this={ref}
  data-slot="assistant-mark"
  aria-hidden="true"
  class={cn("flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-subtle text-link [&_svg]:size-[57%]", className)}
  {...rest}
>
  {#if children}
    {@render children?.()}
  {:else}
    <SparkleStrokeIcon />
  {/if}
</span>
