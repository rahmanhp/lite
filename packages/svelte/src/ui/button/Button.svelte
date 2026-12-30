<script lang="ts">
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { type ButtonProps, buttonVariants } from "./button";

  let { ref = $bindable(null), class: className, variant, size, loading = false, disabled, child, type, children, ...rest }: WithRef<ButtonProps, "button"> = $props();

  const attrs = $derived({
    "data-slot": "button",
    type: child ? type : (type ?? "button"),
    class: cn(buttonVariants({ variant, size, loading }), className),
    "aria-busy": loading || undefined,
    // A link has no `disabled`, so it gets `aria-disabled`.
    "aria-disabled": (child && loading) || undefined,
    disabled: (!child && loading) || disabled,
    ...rest,
  });
</script>

{#if child}
  {@render child({ props: attrs })}
{:else}
  <button bind:this={ref} {...attrs}>{@render children?.()}</button>
{/if}
