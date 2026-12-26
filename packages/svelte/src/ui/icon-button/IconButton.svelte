<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { type IconButtonProps, iconButtonVariants } from "./icon-button";

  let {
    ref = $bindable(null),
    class: className,
    variant,
    size,
    child,
    type,
    children,
    ...rest
  }: WithRef<IconButtonProps, "button"> = $props();

  const attrs = $derived({
    "data-slot": "icon-button",
    type: child ? type : (type ?? "button"),
    class: cn(iconButtonVariants({ variant, size }), className),
    ...rest,
  });
</script>

{#if child}
  {@render child({ props: attrs })}
{:else}
  <button bind:this={ref} {...attrs}>{@render children?.()}</button>
{/if}
