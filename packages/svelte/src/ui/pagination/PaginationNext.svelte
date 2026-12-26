<script lang="ts">
  import { ChevronRightStrokeIcon } from "@liteds/icons-svelte";
  import type { HTMLAnchorAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { buttonVariants } from "../button";

  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLAnchorAttributes, "a"> = $props();
</script>

<a bind:this={ref} class={cn(buttonVariants({ variant: "ghost", size: "sm" }), "gap-1 px-2.5", className)} {...rest}>
  {@render children?.()}<ChevronRightStrokeIcon aria-hidden="true" />
</a>
