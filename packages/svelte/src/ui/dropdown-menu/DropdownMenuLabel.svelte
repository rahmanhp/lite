<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { menuLabel } from "../overlay-styles";

  /** Bits UI only has a heading for a group, and it fails outside of one. This label can be anywhere in the menu. */
  let { ref = $bindable(null), class: className, children, ...rest }: WithRef<HTMLAttributes<HTMLDivElement>, "div"> = $props();
</script>

<div bind:this={ref} class={cn(menuLabel, className)} {...rest}>
  {@render children?.()}
</div>
