<script lang="ts">
  import { ChevronRightStrokeIcon } from "@liteds/icons-svelte";
  import type { HTMLLiAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLLiAttributes, "li"> = $props();
</script>

<li bind:this={ref} role="presentation" aria-hidden="true" class={cn("text-fg-subtle [&_svg]:size-3.5", className)} {...rest}>
  {#if children}
    {@render children?.()}
  {:else}
    <ChevronRightStrokeIcon />
  {/if}
</li>
