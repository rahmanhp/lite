<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";

  /** Figma `Web / Avatar Group`: overlapping by 8px, each with a 2px `bg` ring. */
  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLAttributes<HTMLDivElement>, "div"> = $props();
</script>

<div bind:this={ref} data-slot="avatar-group" class={cn("flex -space-x-2 [&>*]:ring-2 [&>*]:ring-bg", className)} {...rest}>
  {@render children?.()}
</div>
