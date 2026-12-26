<script lang="ts">
  import { ChevronLeftStrokeIcon } from "@liteds/icons-svelte";
  import type { HTMLAnchorAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { buttonVariants } from "../button";

  /** Previous / Next as small Ghost buttons with a chevron; pass the visible label as children. */
  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLAnchorAttributes, "a"> = $props();
</script>

<a bind:this={ref} class={cn(buttonVariants({ variant: "ghost", size: "sm" }), "gap-1 px-2.5", className)} {...rest}>
  <ChevronLeftStrokeIcon aria-hidden="true" />{@render children?.()}
</a>
