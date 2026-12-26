<script lang="ts">
  import type { HTMLButtonAttributes } from "svelte/elements";
  import { cn } from "@/lib/cn";
  import type { WithRef } from "@/lib/node";
  import { buttonVariants } from "../button";
  import { CloseContext } from "./toast";

  /** A small Secondary button; `altText` says how to do the same without the toast. */
  let {
    ref = $bindable(null),
    altText,
    onclick,
    class: className,
    children,
    ...rest
  }: WithRef<HTMLButtonAttributes, "button"> & { altText: string } = $props();

  const close = CloseContext.get();
</script>

<button
  bind:this={ref}
  type="button"
  data-toast-alt-text={altText}
  onclick={(event) => {
    onclick?.(event);
    if (!event.defaultPrevented) close()();
  }}
  class={cn(buttonVariants({ variant: "secondary", size: "sm" }), className)}
  {...rest}
>
  {@render children?.()}
</button>
