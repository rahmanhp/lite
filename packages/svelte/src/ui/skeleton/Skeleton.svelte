<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  /** Figma `Web / Skeleton`: `muted` blocks (text lines r4, avatars round, media r12) that pulse while loading. */
  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLAttributes<HTMLDivElement>, "div"> = $props();
</script>

<div bind:this={ref} data-slot="skeleton" aria-hidden="true" class={cn("animate-pulse rounded-sm bg-muted", className)} {...rest}>
  {@render children?.()}
</div>
